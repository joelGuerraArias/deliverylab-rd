import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Command, Zap, Code, Terminal, ArrowRight } from 'lucide-react';
import { TypeAnimation } from 'react-type-animation';

export const HomePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'protocol' | 'lab'>('protocol');
  
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative pt-16 pb-24 px-4 md:px-8 lg:px-12 z-10 bg-brand-dark">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block bg-brand-dark py-2 px-4 rounded-full text-brand-light/90 text-sm font-medium mb-6 border border-brand-light/15 shadow-lg">
              <span>Advanced quantum intelligence v1.0.1</span>
            </div>
            <h1 className="text-5xl font-bold mb-8 leading-tight text-brand-light/90">
              Advanced <span className="text-brand-accent">$DREAMS</span> Interface
            </h1>
            
            <div className="flex flex-col sm:flex-row justify-center gap-6 mt-12">
              <Link 
                to="/protocol"
                className="bg-brand-dark hover:bg-brand-light/10 text-brand-light px-10 py-4 rounded-lg transition-all flex items-center justify-center gap-2 font-medium text-lg shadow-lg border border-brand-light/50 cursor-pointer"
              >
                <Terminal className="w-5 h-5" />
                Access Terminal
              </Link>
              <Link 
                to="/laboratory"
                className="bg-brand-dark hover:bg-brand-light/10 text-brand-light border border-brand-light/20 px-10 py-4 rounded-lg transition-all flex items-center justify-center gap-2 font-medium text-lg shadow-lg cursor-pointer"
              >
                <Command className="w-5 h-5" />
                Enter Studio
              </Link>
            </div>
          </div>
          
          {/* Preview Card */}
          <div className="bg-brand-dark border border-brand-light/20 rounded-lg shadow-xl overflow-hidden max-w-5xl mx-auto">
            {/* Tabs */}
            <div className="flex border-b border-brand-light/15 bg-brand-dark">
              <button 
                onClick={() => setActiveTab('protocol')}
                className={`px-6 py-3 font-medium flex items-center gap-2 transition-colors ${
                  activeTab === 'protocol' 
                    ? 'text-brand-light/90 border-b-2 border-brand-light' 
                    : 'text-brand-light/60 hover:text-brand-light/90 hover:bg-brand-dark/20'
                }`}
              >
                <Terminal className="w-4 h-4" />
                Dreams AI Terminal
              </button>
              <button
                onClick={() => setActiveTab('lab')}
                className={`px-6 py-3 font-medium flex items-center gap-2 transition-colors ${
                  activeTab === 'lab' 
                    ? 'text-brand-light/90 border-b-2 border-brand-light' 
                    : 'text-brand-light/60 hover:text-brand-light/90 hover:bg-brand-dark/20'
                }`}
              >
                <Command className="w-4 h-4" />
                Creative Studio
              </button>
            </div>
            
            {/* Preview Content */}
            <div className="p-6">
              {activeTab === 'protocol' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-brand-light/90 flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-brand-light/90" />
                      Advanced Web Search Interface
                    </h3>
                    <div className="flex space-x-3">
                      <button className="px-3 py-1 rounded-md bg-brand-accent text-brand-dark flex items-center gap-1 text-sm shadow-sm font-bold">
                        <Command className="w-3 h-3" />
                        Web Search
                      </button>
                      <button className="px-3 py-1 rounded-md bg-brand-dark border border-brand-light/30 text-brand-light/60 flex items-center gap-1 text-sm">
                        <Zap className="w-3 h-3" />
                        News
                      </button>
                      <button className="px-3 py-1 rounded-md bg-brand-dark border border-brand-light/30 text-brand-light/60 flex items-center gap-1 text-sm">
                        <Zap className="w-3 h-3" />
                        <Zap className="w-3 h-3" />
                        Research
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-light/90 flex items-center justify-center flex-shrink-0 shadow-lg">
                        <Command className="w-5 h-5 text-brand-dark" />
                      </div>
                      <div className="bg-brand-dark text-brand-light/90 p-4 rounded-lg max-w-[80%] shadow-md border border-brand-light/30">
                        <TypeAnimation
                          sequence={["Welcome to Dreams AI v1.0.1. I am your advanced $DREAMS interface into the collective intelligence network. How may I assist your inquiry today?"]}
                          wrapper="span"
                          speed={40}
                          style={{ display: 'inline-block' }}
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-end gap-3">
                      <div className="bg-brand-dark text-brand-light/90 border border-brand-light/20 p-4 rounded-lg max-w-[80%] shadow-md">
                        What are the latest advances in AI?
                      </div>
                      <div className="w-8 h-8 rounded-full bg-brand-dark flex items-center justify-center flex-shrink-0 border border-brand-light/20 shadow-md">
                        <Command className="w-5 h-5 text-brand-light/90" />
                      </div>
                    </div>
                    
                    <div className="flex justify-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-light/90 flex items-center justify-center flex-shrink-0 shadow-lg">
                        <Command className="w-5 h-5 text-brand-dark" />
                      </div>
                      <div className="bg-brand-dark border border-brand-light/30 text-brand-light/90 p-4 rounded-lg max-w-[80%] shadow-md">
                        <TypeAnimation
                          sequence={["Recent AI developments include significant advancements in generative models, multimodal learning systems that can process diverse data types simultaneously, and more efficient AI architectures that require less computational resources. Companies continue to push the boundaries in natural language processing and computer vision, while there's an increasing focus on ethical AI development and regulation."]}
                          wrapper="span"
                          speed={40}
                          style={{ display: 'inline-block' }}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-center">
                    <Link
                      to="/protocol"
                      className="bg-brand-light/90 hover:bg-brand-light text-brand-dark px-6 py-2 rounded-lg flex items-center gap-2 transition-colors border border-brand-light/50 shadow-lg cursor-pointer"
                    >
                      Open Terminal
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </div>
                </div>
              )}
              
              {activeTab === 'lab' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-brand-light/90 flex items-center gap-2">
                      <Command className="w-5 h-5 text-brand-light/90" />
                      Creative <span className="text-brand-accent">$DREAMS</span> Synthesis
                    </h3>
                    <div className="flex space-x-3">
                      <button className="px-3 py-1 rounded-md bg-brand-accent text-brand-dark flex items-center gap-1 text-sm shadow-sm font-bold">
                        <Command className="w-3 h-3" />
                        Visual
                      </button>
                      <button className="px-3 py-1 rounded-md bg-brand-dark border border-brand-light/30 text-brand-light/60 flex items-center gap-1 text-sm">
                        <Code className="w-3 h-3" />
                        Code
                      </button>
                      <button className="px-3 py-1 rounded-md bg-brand-dark border border-brand-light/30 text-brand-light/60 flex items-center gap-1 text-sm">
                        <Zap className="w-3 h-3" />
                        Data
                      </button>
                    </div>
                  </div>
                  
                  <div className="bg-brand-dark p-6 rounded-lg border border-brand-light/15 shadow-lg flex-1 flex flex-col">
                    <div className="w-16 h-16 rounded-full bg-brand-accent/20 mx-auto mb-6 flex items-center justify-center border border-brand-accent/20">
                      <Code className="w-8 h-8 text-brand-light/90" />
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-brand-light/90 text-center">Code Studio</h3>
                    <p className="text-brand-light/60 mb-6 leading-relaxed text-center flex-grow">
                      Your personal AI-powered environment to bring any programming idea to life. The only limit is your imagination.
                    </p>
                    <Link to="/laboratory" className="text-brand-accent hover:text-brand-accent/80 flex items-center gap-1 font-medium group cursor-pointer justify-center mt-auto">
                      Enter Studio <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      
      {/* Announcement Bar */}
      <section className="py-3 px-4 bg-brand-dark text-center relative z-10 border-y border-brand-light/15">
        <div className="inline-block bg-brand-dark py-2 px-6 rounded-full text-brand-light/90 text-sm font-medium border border-brand-light/25 shadow-md">
          <span>Dreams AI v1.0.1 - Now with advanced web search capabilities</span>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="relative py-20 px-4 md:px-8 lg:px-12 bg-brand-dark z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6 text-brand-light/90">
              Advanced <span className="text-brand-accent">$DREAMS</span> Capabilities
            </h2>
            <p className="text-brand-light/70 max-w-2xl mx-auto text-lg">
              <TypeAnimation
                sequence={["Dreams AI offers unprecedented access to intelligence networks, delivering powerful analysis and insights through advanced $DREAMS interfaces."]}
                wrapper="span"
                speed={40}
                style={{ display: 'inline-block' }}
              />
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-brand-dark backdrop-blur-sm border border-brand-light/15 rounded-xl p-8 shadow-xl transform transition-transform hover:scale-105 group">
              <div className="w-16 h-16 rounded-full bg-brand-light/20 mb-6 flex items-center justify-center border border-brand-light/20 shadow-lg group-hover:bg-brand-light/30 transition-colors">
                <Terminal className="w-8 h-8 text-brand-light/90" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-brand-light/90">Dreams AI Terminal</h3>
              <p className="text-brand-light/60 mb-6 leading-relaxed">
                Interact with the collective intelligence through a secure <span className="text-brand-accent">$DREAMS</span> interface with multiple complexity levels.
              </p>
              <Link to="/protocol" className="text-brand-accent hover:text-brand-accent/80 flex items-center gap-1 font-medium group cursor-pointer">
                Access Terminal <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="bg-brand-dark backdrop-blur-sm border border-brand-light/15 rounded-xl p-8 shadow-xl transform transition-transform hover:scale-105 group">
              <div className="w-16 h-16 rounded-full bg-brand-light/20 mb-6 flex items-center justify-center border border-brand-light/20 shadow-lg group-hover:bg-brand-light/30 transition-colors">
                <Command className="w-8 h-8 text-brand-light/90" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-brand-light/90">Creative Studio</h3>
              <p className="text-brand-light/60 mb-6 leading-relaxed">
                Generate visual, code, and data outputs using state-of-the-art <span className="text-brand-accent">$DREAMS</span> synthesis models.
              </p>
              <Link to="/laboratory" className="text-brand-accent hover:text-brand-accent/80 flex items-center gap-1 font-medium group cursor-pointer">
                Enter Studio <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-12 px-4 md:px-8 lg:px-12 bg-brand-dark border-t border-brand-light/15">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-brand-light/70 mb-8 max-w-2xl mx-auto">
            <TypeAnimation
              sequence={["Join thousands of users already leveraging the power of Dreams AI for enhanced productivity, creativity, and problem-solving capabilities."]}
              wrapper="p"
              speed={70}
              style={{ display: 'inline-block' }}
              cursor={false}
            />
          </p>
          <div className="flex justify-center space-x-6 mb-8">
            <Link to="/protocol" className="text-brand-light/80 hover:text-brand-light transition-colors">
              Terminal
            </Link>
            <Link to="/laboratory" className="text-brand-light/80 hover:text-brand-light transition-colors">
              Studio
            </Link>
            <a href="https://x.com/DreamsAI" target="_blank" rel="noopener noreferrer" className="text-brand-light hover:text-brand-light/80 transition-colors">
              <i className="fab fa-twitter"></i>
            </a>
          </div>
          <p className="text-brand-light/50 text-sm">
            © {new Date().getFullYear()} Dreams AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};