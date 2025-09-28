import React from 'react';
import { ExclamationTriangleIcon, HomeIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Button } from '../components/common/Button';
import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center space-y-8 max-w-md">
        <div className="space-y-4">
          <ExclamationTriangleIcon className="w-24 h-24 text-neon-red mx-auto opacity-80" />
          <div>
            <h1 className="text-6xl font-retro font-bold text-neon-red mb-2">404</h1>
            <h2 className="text-2xl font-retro font-bold text-white mb-4">
              Page Not Found
            </h2>
            <p className="text-gray-400 leading-relaxed">
              The page you're looking for doesn't exist or has been moved. 
              Let's get you back to exploring BeaconWealth's financial modules.
            </p>
          </div>
        </div>
        
        <div className="space-y-3">
          <Button
            variant="primary"
            neon
            fullWidth
            onClick={() => navigate('/dashboard')}
            leftIcon={<HomeIcon className="w-4 h-4" />}
          >
            Go to Dashboard
          </Button>
          
          <Button
            variant="outline"
            neon
            fullWidth
            onClick={() => navigate(-1)}
            leftIcon={<ArrowLeftIcon className="w-4 h-4" />}
          >
            Go Back
          </Button>
        </div>
        
        <div className="pt-6 border-t border-retro-light">
          <p className="text-sm text-gray-500 font-mono">
            Error Code: 404 | Page Not Found
          </p>
        </div>
      </div>
    </div>
  );
}