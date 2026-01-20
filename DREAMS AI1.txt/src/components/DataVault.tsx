import React, { useState } from 'react';
import { Database, Search, Filter, Clock, Download, FileText, BarChart3, Brain } from 'lucide-react';
import { useUserStore } from '../services/userContext';

interface DataItem {
  id: string;
  title: string;
  type: 'conversation' | 'synthesis' | 'analysis';
  date: Date;
  content: string;
  size: string;
}

export const DataVault: React.FC = () => {
  const { conversationHistory } = useUserStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Mock data items combined with actual conversation history
  const generateMockData = (): DataItem[] => {
    // Convert conversation history to data items
    const conversationItems = conversationHistory.reduce((acc: DataItem[], message, index) => {
      if (index % 2 === 0) { // Only create items for user messages
        acc.push({
          id: `conv-${index}`,
          title: `Conversation ${Math.floor(index/2) + 1}`,
          type: 'conversation',
          date: new Date(Date.now() - Math.random() * 604800000), // Random time in the last week
          content: message.content,
          size: `${(message.content.length / 1024).toFixed(2)} KB`
        });
      }
      return acc;
    }, []);

    // Add some mock synthesis and analysis items
    const mockItems: DataItem[] = [
      {
        id: 'synth-1',
        title: 'Neural Network Visualization',
        type: 'synthesis',
        date: new Date(Date.now() - 86400000 * 2), // 2 days ago
        content: 'Visual representation of neural pathways in a multi-layered network architecture',
        size: '4.2 MB'
      },
      {
        id: 'synth-2',
        title: 'Quantum Interface Design',
        type: 'synthesis',
        date: new Date(Date.now() - 86400000 * 3), // 3 days ago
        content: 'Conceptual interface for quantum computing operations and visualization',
        size: '3.8 MB'
      },
      {
        id: 'analysis-1',
        title: 'Dataset Correlation Analysis',
        type: 'analysis',
        date: new Date(Date.now() - 86400000), // 1 day ago
        content: 'Statistical analysis of pattern correlations in the provided dataset',
        size: '1.2 MB'
      },
      {
        id: 'analysis-2',
        title: 'Predictive Model Performance',
        type: 'analysis',
        date: new Date(Date.now() - 86400000 * 4), // 4 days ago
        content: 'Performance metrics for the predictive model generated from user parameters',
        size: '845 KB'
      }
    ];

    return [...conversationItems, ...mockItems].sort((a, b) => b.date.getTime() - a.date.getTime());
  };

  const dataItems = generateMockData();

  // Filter and sort data items
  const filteredItems = dataItems
    .filter(item => 
      (filterType === 'all' || item.type === filterType) &&
      (item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
       item.content.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      const timeA = a.date.getTime();
      const timeB = b.date.getTime();
      return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
    });

  // Type icon mapping
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'conversation':
        return <FileText className="w-5 h-5 text-brand-light" />;
      case 'synthesis':
        return <Brain className="w-5 h-5 text-brand-light" />;
      case 'analysis':
        return <BarChart3 className="w-5 h-5 text-brand-light" />;
      default:
        return <FileText className="w-5 h-5 text-brand-light" />;
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex px-4 py-3 bg-brand-dark/20 border-b border-brand-light/20 items-center justify-between">
        <div className="flex items-center">
          <Database className="w-5 h-5 text-brand-light mr-2" />
          <h2 className="text-lg font-bold text-brand-light">Neural Data Repository</h2>
        </div>
        
        <div className="flex space-x-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-brand-light/50" />
            <input
              type="text"
              placeholder="Search data..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 py-1 pr-3 bg-brand-dark/30 border border-brand-light/20 rounded-md text-brand-light placeholder-brand-light/40 focus:outline-none focus:border-brand-light"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-brand-light/70" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-brand-dark/30 border border-brand-light/20 rounded-md py-1 px-2 text-brand-light focus:outline-none focus:border-brand-light"
            >
              <option value="all">All Types</option>
              <option value="conversation">Conversations</option>
              <option value="synthesis">Syntheses</option>
              <option value="analysis">Analyses</option>
            </select>
          </div>
          
          <button
            onClick={() => setSortOrder(order => order === 'asc' ? 'desc' : 'asc')}
            className="flex items-center space-x-1 bg-brand-dark/30 border border-brand-light/20 rounded-md py-1 px-2 text-brand-light hover:bg-brand-dark/50 transition-colors"
          >
            <Clock className="w-4 h-4" />
            <span>{sortOrder === 'desc' ? 'Newest' : 'Oldest'}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto bg-brand-dark/90">
        {filteredItems.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-brand-light/60">No data matching your criteria found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map(item => (
              <div key={item.id} className="bg-brand-dark/10 border border-brand-light/20 rounded-lg p-4 hover:bg-brand-dark/20 transition-colors group">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-brand-light/20 flex items-center justify-center">
                      {getTypeIcon(item.type)}
                    </div>
                    <h3 className="font-bold text-brand-light truncate max-w-[180px]">{item.title}</h3>
                  </div>
                  <span className="text-xs text-brand-light/60">{item.size}</span>
                </div>
                
                <p className="text-sm text-brand-light/80 mb-3 line-clamp-2">{item.content}</p>
                
                <div className="flex justify-between items-center">
                  <span className="text-xs text-brand-light/60">
                    {item.date.toLocaleDateString()} {item.date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                  
                  <button className="text-brand-light opacity-0 group-hover:opacity-100 transition-opacity">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};