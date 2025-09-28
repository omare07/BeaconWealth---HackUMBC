import React from 'react';
import { ExclamationTriangleIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { Button } from './Button';

export interface ErrorFallbackProps {
  error: Error;
  resetErrorBoundary: () => void;
}

export function ErrorFallback({ error, resetErrorBoundary }: ErrorFallbackProps) {
  return (
    <div className="min-h-screen bg-retro-dark flex items-center justify-center p-4">
      <div className="retro-card max-w-md w-full text-center">
        <div className="mb-6">
          <ExclamationTriangleIcon className="w-16 h-16 text-neon-red mx-auto mb-4" />
          <h1 className="text-2xl font-retro font-bold text-neon-red mb-2">
            System Error
          </h1>
          <p className="text-gray-300 mb-4">
            Something went wrong. The system encountered an unexpected error.
          </p>
          
          {/* Error details */}
          <details className="text-left mb-6">
            <summary className="cursor-pointer text-sm text-gray-400 hover:text-white mb-2">
              Technical Details
            </summary>
            <div className="bg-retro-darker p-3 rounded border border-retro-light">
              <p className="text-xs font-mono text-neon-red break-all">
                {error.message}
              </p>
              {error.stack && (
                <pre className="text-xs text-gray-400 mt-2 overflow-auto max-h-32">
                  {error.stack}
                </pre>
              )}
            </div>
          </details>
        </div>

        <div className="space-y-3">
          <Button
            onClick={resetErrorBoundary}
            variant="primary"
            neon
            fullWidth
            leftIcon={<ArrowPathIcon className="w-4 h-4" />}
          >
            Try Again
          </Button>
          
          <Button
            onClick={() => window.location.href = '/'}
            variant="outline"
            fullWidth
          >
            Return Home
          </Button>
        </div>

        <div className="mt-6 pt-4 border-t border-retro-light">
          <p className="text-xs text-gray-400">
            If this problem persists, please contact support.
          </p>
        </div>
      </div>
    </div>
  );
}