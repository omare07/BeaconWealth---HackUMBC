import React from 'react';
import { UserIcon, CogIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import { Card, StatCard } from '../components/common/Card';
import { Button } from '../components/common/Button';

export default function ProfilePage() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <UserIcon className="w-12 h-12 text-primary-500" />
        <div>
          <h1 className="display-lg font-display font-bold text-primary-600">Profile</h1>
          <p className="body-lg text-text-secondary">Manage your account and preferences</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-elevated p-6 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="body-sm text-text-muted font-mono">Questions Asked</p>
              <p className="financial-medium text-text-primary">47</p>
              <p className="body-sm font-mono text-success-500">+12 this week</p>
            </div>
            <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
              <ChartBarIcon className="w-6 h-6 text-primary-500" />
            </div>
          </div>
        </div>
        <div className="card-elevated p-6 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="body-sm text-text-muted font-mono">Quizzes Completed</p>
              <p className="financial-medium text-text-primary">23</p>
              <p className="body-sm font-mono text-success-500">+5 this week</p>
            </div>
            <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-between">
              <ChartBarIcon className="w-6 h-6 text-primary-500" />
            </div>
          </div>
        </div>
        <div className="card-elevated p-6 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="body-sm text-text-muted font-mono">Code Executions</p>
              <p className="financial-medium text-text-primary">156</p>
              <p className="body-sm font-mono text-success-500">+34 this week</p>
            </div>
            <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
              <ChartBarIcon className="w-6 h-6 text-primary-500" />
            </div>
          </div>
        </div>
        <div className="card-elevated p-6 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="body-sm text-text-muted font-mono">Learning Streak</p>
              <p className="financial-medium text-text-primary">12 days</p>
              <p className="body-sm font-mono text-success-500">Personal best!</p>
            </div>
            <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
              <ChartBarIcon className="w-6 h-6 text-primary-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Profile Settings */}
      <div className="grid grid-cols-2 gap-6">
        <div className="card-elevated p-6">
          <h3 className="heading-md font-display font-bold text-primary-600 mb-4">
            Account Information
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block body-sm text-text-muted mb-1">Name</label>
              <p className="text-text-primary font-mono">Demo User</p>
            </div>
            <div>
              <label className="block body-sm text-text-muted mb-1">Email</label>
              <p className="text-text-primary font-mono">demo@beaconwealth.dev</p>
            </div>
            <div>
              <label className="block body-sm text-text-muted mb-1">Member Since</label>
              <p className="text-text-primary font-mono">January 2024</p>
            </div>
            <Button variant="outline-primary" leftIcon={<CogIcon className="w-4 h-4" />}>
              Edit Profile
            </Button>
          </div>
        </div>

        <div className="card-elevated p-6">
          <h3 className="heading-md font-display font-bold text-primary-600 mb-4">
            Learning Progress
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="body-sm text-text-muted">Financial Basics</span>
                <span className="body-sm text-success-500">85%</span>
              </div>
              <div className="w-full bg-background-secondary rounded-full h-2">
                <div className="bg-success-500 h-2 rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="body-sm text-text-muted">Investment Strategy</span>
                <span className="body-sm text-primary-500">72%</span>
              </div>
              <div className="w-full bg-background-secondary rounded-full h-2">
                <div className="bg-primary-500 h-2 rounded-full" style={{ width: '72%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="body-sm text-text-muted">Risk Management</span>
                <span className="body-sm text-warning-500">58%</span>
              </div>
              <div className="w-full bg-background-secondary rounded-full h-2">
                <div className="bg-warning-500 h-2 rounded-full" style={{ width: '58%' }}></div>
              </div>
            </div>
            <Button variant="outline-primary" leftIcon={<ChartBarIcon className="w-4 h-4" />}>
              View Detailed Progress
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}