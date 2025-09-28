import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ 
  content, 
  className = '' 
}) => {
  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Headings
          h1: ({ children }) => (
            <h1 className="heading-lg font-display font-bold text-primary-600 mb-4 mt-6 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="heading-md font-display font-bold text-primary-600 mb-3 mt-5 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="heading-sm font-display font-bold text-primary-600 mb-2 mt-4 first:mt-0">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="body-lg font-bold text-text-primary mb-2 mt-3 first:mt-0">
              {children}
            </h4>
          ),
          h5: ({ children }) => (
            <h5 className="body-md font-bold text-text-primary mb-2 mt-3 first:mt-0">
              {children}
            </h5>
          ),
          h6: ({ children }) => (
            <h6 className="body-sm font-bold text-text-primary mb-2 mt-3 first:mt-0">
              {children}
            </h6>
          ),
          
          // Paragraphs
          p: ({ children }) => (
            <p className="body-sm leading-relaxed text-text-primary mb-3 last:mb-0">
              {children}
            </p>
          ),
          
          // Strong/Bold text
          strong: ({ children }) => (
            <strong className="font-bold text-primary-600">
              {children}
            </strong>
          ),
          
          // Emphasis/Italic text
          em: ({ children }) => (
            <em className="italic text-text-secondary">
              {children}
            </em>
          ),
          
          // Lists
          ul: ({ children }) => (
            <ul className="list-disc list-inside space-y-1 mb-3 ml-4 text-text-primary">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside space-y-1 mb-3 ml-4 text-text-primary">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="body-sm leading-relaxed">
              {children}
            </li>
          ),
          
          // Links
          a: ({ href, children }) => (
            <a 
              href={href}
              className="text-primary-500 hover:text-primary-400 underline transition-colors duration-200"
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
          
          // Code
          code: ({ children, className }) => {
            const isInline = !className;
            if (isInline) {
              return (
                <code className="bg-background-secondary text-primary-500 px-1.5 py-0.5 rounded text-sm font-mono">
                  {children}
                </code>
              );
            }
            return (
              <code className="block bg-navy-900 text-primary-400 p-3 rounded-md text-sm font-mono overflow-x-auto whitespace-pre">
                {children}
              </code>
            );
          },
          
          // Code blocks
          pre: ({ children }) => (
            <pre className="bg-navy-900 text-primary-400 p-4 rounded-md text-sm font-mono overflow-x-auto mb-4 border border-border-primary">
              {children}
            </pre>
          ),
          
          // Blockquotes
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-primary-500 pl-4 py-2 mb-4 bg-background-secondary rounded-r-md">
              <div className="text-text-secondary italic">
                {children}
              </div>
            </blockquote>
          ),
          
          // Horizontal rule
          hr: () => (
            <hr className="border-border-primary my-6" />
          ),
          
          // Tables
          table: ({ children }) => (
            <div className="overflow-x-auto mb-4">
              <table className="w-full border-collapse border border-border-primary rounded-md">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-background-secondary">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody>
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="border-b border-border-secondary">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="text-left py-2 px-3 text-primary-600 font-mono body-sm font-bold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="py-2 px-3 text-text-secondary body-sm">
              {children}
            </td>
          ),
          
          // Task lists (GitHub Flavored Markdown)
          input: ({ type, checked, disabled }) => {
            if (type === 'checkbox') {
              return (
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  className="mr-2 text-primary-500 focus:ring-primary-500 focus:ring-2"
                  readOnly
                />
              );
            }
            return <input type={type} checked={checked} disabled={disabled} />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;