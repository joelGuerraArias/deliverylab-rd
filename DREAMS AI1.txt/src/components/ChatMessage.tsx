import React from 'react';
import { Terminal, User } from 'lucide-react';
import { TypeAnimation } from 'react-type-animation';

interface ChatMessageProps {
  type: 'user' | 'ai';
  content: string;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ type, content }) => {
  const isUser = type === 'user';

  const icon = isUser ? (
    <User className="w-5 h-5 text-brand-accent/80" />
  ) : (
    <Terminal className="w-5 h-5 text-brand-accent/80" />
  );

  const messagePrefix = isUser ? null : '> ';

  return (
    <div className="flex items-start gap-3">
      <div className="shrink-0">{icon}</div>
      <div className="flex-grow pt-0.5">
        <p className="leading-relaxed text-brand-accent font-mono">
          {messagePrefix}
          {isUser ? (
            content
          ) : (
            <TypeAnimation
              sequence={[content]}
              wrapper="span"
              speed={80}
              cursor={true}
              repeat={0}
            />
          )}
        </p>
      </div>
    </div>
  );
};