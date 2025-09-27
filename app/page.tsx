'use client';

import { useState, useEffect } from 'react';
import { Plus, Filter, Search, TrendingUp } from 'lucide-react';
import { AppHeader } from './components/AppHeader';
import { DrawCard } from './components/DrawCard';
import { StatsOverview } from './components/StatsOverview';
import { CreateDrawModal } from './components/CreateDrawModal';
import { Draw, DrawStats } from '@/lib/types';

export default function HomePage() {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [stats, setStats] = useState<DrawStats>(MOCK_STATS);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'upcoming' | 'completed'>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Load data from API
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/draws');
        if (response.ok) {
          const data = await response.json();
          setDraws(data.draws);
          setStats({
            totalDraws: data.total,
            activeDraws: data.draws.filter((d: Draw) => d.status === 'active').length,
            totalPrizePool: data.draws.reduce((sum: number, d: Draw) => sum + parseFloat(d.prizePool), 0).toString(),
            totalParticipants: data.draws.reduce((sum: number, d: Draw) => sum + d.participantCount, 0),
          });
        } else {
          // Fallback to mock data if API fails
          console.warn('API call failed, using mock data');
          setDraws([]);
          setStats({
            totalDraws: 0,
            activeDraws: 0,
            totalPrizePool: '0',
            totalParticipants: 0,
          });
        }
      } catch (error) {
        console.error('Error loading data:', error);
        setDraws([]);
        setStats({
          totalDraws: 0,
          activeDraws: 0,
          totalPrizePool: '0',
          totalParticipants: 0,
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Filter draws based on search and status
  const filteredDraws = draws.filter(draw => {
    const matchesSearch = draw.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         draw.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || draw.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateDraw = async (drawData: any) => {
    try {
      const response = await fetch('/api/create-draw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...drawData,
          organizerAddress: '0x1234...5678', // Would come from connected wallet
        }),
      });

      if (response.ok) {
        const result = await response.json();
        // Refresh the draws list
        const drawsResponse = await fetch('/api/draws');
        if (drawsResponse.ok) {
          const data = await drawsResponse.json();
          setDraws(data.draws);
          setStats({
            totalDraws: data.total,
            activeDraws: data.draws.filter((d: Draw) => d.status === 'active').length,
            totalPrizePool: data.draws.reduce((sum: number, d: Draw) => sum + parseFloat(d.prizePool), 0).toString(),
            totalParticipants: data.draws.reduce((sum: number, d: Draw) => sum + d.participantCount, 0),
          });
        }
      } else {
        const error = await response.json();
        console.error('Failed to create draw:', error);
        alert('Failed to create draw: ' + error.error);
      }
    } catch (error) {
      console.error('Error creating draw:', error);
      alert('Error creating draw');
    }
  };

  const handleEnterDraw = async (drawId: string) => {
    try {
      const draw = draws.find(d => d.drawId.toString() === drawId);
      if (!draw) return;

      const response = await fetch('/api/enter-draw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          drawId: parseInt(drawId),
          entryFee: draw.entryFee,
          participantAddress: '0x5678...9abc', // Would come from connected wallet
          didToken: '0x0000000000000000000000000000000000000000000000000000000000000000', // Mock DID token
        }),
      });

      if (response.ok) {
        // Refresh the draws list
        const drawsResponse = await fetch('/api/draws');
        if (drawsResponse.ok) {
          const data = await drawsResponse.json();
          setDraws(data.draws);
        }
      } else {
        const error = await response.json();
        console.error('Failed to enter draw:', error);
        alert('Failed to enter draw: ' + error.error);
      }
    } catch (error) {
      console.error('Error entering draw:', error);
      alert('Error entering draw');
    }
  };

  const handleViewDraw = (drawId: string) => {
    // Navigate to draw details (would use router in real app)
    console.log('Viewing draw:', drawId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-8">
            {/* Stats skeleton */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-surface/50 rounded-xl" />
              ))}
            </div>
            
            {/* Cards skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 bg-surface/50 rounded-xl" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AppHeader />
      
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gradient mb-4">
            Verifiably Fair Draws
          </h1>
          <p className="text-lg text-muted max-w-2xl mx-auto mb-8">
            Create and participate in transparent, secure, and privacy-preserving lotteries 
            powered by blockchain technology and verifiable randomness.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Create Draw</span>
            </button>
            <div className="flex items-center space-x-2 text-muted">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">Powered by Chainlink VRF</span>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <StatsOverview stats={stats} />

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0 sm:space-x-4 mb-8">
          <div className="flex items-center space-x-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                placeholder="Search draws..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10 w-full sm:w-64"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-muted" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-fg focus:border-accent focus:ring-2 focus:ring-accent/20"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="text-sm text-muted">
            {filteredDraws.length} draw{filteredDraws.length !== 1 ? 's' : ''} found
          </div>
        </div>

        {/* Draws Grid */}
        {filteredDraws.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDraws.map((draw) => (
              <DrawCard
                key={draw.drawId}
                draw={draw}
                variant={draw.status}
                onEnter={handleEnterDraw}
                onView={handleViewDraw}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-muted" />
            </div>
            <h3 className="text-xl font-semibold text-fg mb-2">No draws found</h3>
            <p className="text-muted mb-6">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Be the first to create a verifiably fair draw!'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="btn-primary"
              >
                Create First Draw
              </button>
            )}
          </div>
        )}

        {/* Create Draw Modal */}
        <CreateDrawModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateDraw}
        />
      </main>
    </div>
  );
}
