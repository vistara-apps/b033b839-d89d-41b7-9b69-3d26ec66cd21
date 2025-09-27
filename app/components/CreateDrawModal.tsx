'use client';

import { useState } from 'react';
import { X, Calendar, DollarSign, Users, Shield, Info } from 'lucide-react';

interface CreateDrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (drawData: any) => void;
}

export function CreateDrawModal({ isOpen, onClose, onSubmit }: CreateDrawModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    prizePool: '',
    entryFee: '',
    maxEntries: '',
    endDate: '',
    endTime: '',
    verificationRequirements: [] as string[],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const verificationOptions = [
    'DID Verification',
    'Age 18+',
    'Community Member',
    'KYC Verified',
    'Unique Wallet',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      onSubmit(formData);
      onClose();
      setFormData({
        title: '',
        description: '',
        prizePool: '',
        entryFee: '',
        maxEntries: '',
        endDate: '',
        endTime: '',
        verificationRequirements: [],
      });
    } catch (error) {
      console.error('Error creating draw:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerificationToggle = (requirement: string) => {
    setFormData(prev => ({
      ...prev,
      verificationRequirements: prev.verificationRequirements.includes(requirement)
        ? prev.verificationRequirements.filter(req => req !== requirement)
        : [...prev.verificationRequirements, requirement]
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass-card rounded-2xl border border-border/50 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <div>
            <h2 className="text-2xl font-bold text-fg">Create New Draw</h2>
            <p className="text-sm text-muted">Set up a verifiably fair lottery draw</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-surface rounded-lg transition-colors duration-200"
          >
            <X className="w-5 h-5 text-muted" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-fg flex items-center space-x-2">
              <Info className="w-5 h-5 text-accent" />
              <span>Basic Information</span>
            </h3>
            
            <div>
              <label className="block text-sm font-medium text-fg mb-2">
                Draw Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="input-field w-full"
                placeholder="e.g., Weekly ETH Lottery"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-fg mb-2">
                Description *
              </label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="input-field w-full h-24 resize-none"
                placeholder="Describe your draw and what participants can win..."
              />
            </div>
          </div>

          {/* Prize & Entry */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-fg flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-accent" />
              <span>Prize & Entry Details</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-fg mb-2">
                  Prize Pool (ETH) *
                </label>
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  required
                  value={formData.prizePool}
                  onChange={(e) => setFormData(prev => ({ ...prev, prizePool: e.target.value }))}
                  className="input-field w-full"
                  placeholder="1.0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-fg mb-2">
                  Entry Fee (ETH) *
                </label>
                <input
                  type="number"
                  step="0.0001"
                  min="0"
                  required
                  value={formData.entryFee}
                  onChange={(e) => setFormData(prev => ({ ...prev, entryFee: e.target.value }))}
                  className="input-field w-full"
                  placeholder="0.01"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-fg mb-2">
                Maximum Entries *
              </label>
              <input
                type="number"
                min="1"
                required
                value={formData.maxEntries}
                onChange={(e) => setFormData(prev => ({ ...prev, maxEntries: e.target.value }))}
                className="input-field w-full"
                placeholder="100"
              />
            </div>
          </div>

          {/* Timing */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-fg flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-accent" />
              <span>Draw Timing</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-fg mb-2">
                  End Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-fg mb-2">
                  End Time *
                </label>
                <input
                  type="time"
                  required
                  value={formData.endTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                  className="input-field w-full"
                />
              </div>
            </div>
          </div>

          {/* Verification Requirements */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-fg flex items-center space-x-2">
              <Shield className="w-5 h-5 text-accent" />
              <span>Verification Requirements</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {verificationOptions.map((option) => (
                <label
                  key={option}
                  className="flex items-center space-x-3 p-3 bg-surface/50 rounded-lg border border-border/50 hover:bg-surface/70 cursor-pointer transition-colors duration-200"
                >
                  <input
                    type="checkbox"
                    checked={formData.verificationRequirements.includes(option)}
                    onChange={() => handleVerificationToggle(option)}
                    className="w-4 h-4 text-accent bg-surface border-border rounded focus:ring-accent focus:ring-2"
                  />
                  <span className="text-sm text-fg">{option}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 flex items-center justify-center space-x-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <span>Create Draw</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
