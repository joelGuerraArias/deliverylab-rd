import React from 'react';
import { X, Terminal, Network, Shield, Cpu, Code } from 'lucide-react';

interface MatrixInfoProps {
  onClose: () => void;
}

export const MatrixInfo: React.FC<MatrixInfoProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/95 flex items-center justify-center p-4 z-50">
      <div className="bg-matrix-black/90 border border-matrix-green/30 rounded-lg max-w-2xl w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-matrix-green hover:text-matrix-glow transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        
        <div className="flex items-center gap-3 mb-6">
          <Terminal className="w-8 h-8 text-matrix-green animate-pulse" />
          <h2 className="text-2xl font-bold text-matrix-green">SYSTEM INFORMATION</h2>
        </div>
        
        <div className="space-y-6 text-matrix-green">
          <p className="leading-relaxed">
            Welcome to the Matrix Terminal Interface. This system serves as your gateway to the digital realm, 
            providing advanced capabilities for navigating and manipulating the Matrix.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-matrix-black/50 p-4 rounded-lg border border-matrix-green/30">
              <h3 className="text-xl font-bold mb-3 text-matrix-glow flex items-center gap-2">
                <Shield className="w-5 h-5" />
                SECURITY PROTOCOLS
              </h3>
              <ul className="space-y-2 text-matrix-dim">
                <li>• Quantum Encryption</li>
                <li>• Neural Interface Protection</li>
                <li>• Trace Program Detection</li>
                <li>• Agent Evasion Systems</li>
              </ul>
            </div>

            <div className="bg-matrix-black/50 p-4 rounded-lg border border-matrix-green/30">
              <h3 className="text-xl font-bold mb-3 text-matrix-glow flex items-center gap-2">
                <Network className="w-5 h-5" />
                NETWORK CAPABILITIES
              </h3>
              <ul className="space-y-2 text-matrix-dim">
                <li>• Real-time Code Manipulation</li>
                <li>• System Infiltration</li>
                <li>• Data Stream Analysis</li>
                <li>• Neural Network Access</li>
              </ul>
            </div>
          </div>

          <div className="bg-matrix-black/50 p-4 rounded-lg border border-matrix-green/30">
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="w-5 h-5 text-matrix-glow" />
              <h3 className="text-xl font-bold text-matrix-glow">SYSTEM STATUS</h3>
            </div>
            <p className="text-matrix-dim">
              All systems operational. Matrix connection stable. Neural interface synchronized.
            </p>
          </div>

          <div className="flex justify-center">
            <button
              onClick={onClose}
              className="bg-matrix-green/20 hover:bg-matrix-green/30 text-matrix-glow px-8 py-3 rounded-lg transition-colors flex items-center gap-2"
            >
              <Code className="w-5 h-5" />
              RETURN TO MATRIX
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};