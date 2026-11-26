import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, Trash2, Heart, Loader2, Search } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users/favorites');
      setFavorites(res.data.favorites);
    } catch (err) {
      toast.error('Failed to load favorites');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleRemove = async (id) => {
    setRemovingId(id);
    try {
      await api.delete(`/scans/${id}/favorite`);
      toast.success('Removed from favorites');
      fetchFavorites();
    } catch (err) {
      toast.error('Failed to remove');
    } finally {
      setRemovingId(null);
    }
  };

  const formatCurrency = (val) => val ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val) : 'N/A';

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <Star className="w-8 h-8 text-yellow-500" />
          Favorites
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">{favorites.length} saved vehicle{favorites.length !== 1 ? 's' : ''}</p>
      </div>

      {loading ? (
        <div className="card p-8 text-center">
          <Loader2 className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500 dark:text-slate-400">Loading favorites...</p>
        </div>
      ) : favorites.length === 0 ? (
        <div className="card p-12 text-center">
          <Heart className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">No favorites yet</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Star vehicles from your scan history to save them here</p>
          <Link to="/" className="btn-primary inline-flex gap-2">
            <Search className="w-4 h-4" />
            Scan a Plate
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {favorites.map((scan) => (
            <FavoriteCard key={scan.id} scan={scan} onRemove={handleRemove} removingId={removingId} />
          ))}
        </div>
      )}
    </div>
  );
}

function FavoriteCard({ scan, onRemove, removingId }) {
  const v = scan.vehicleInfo;
  const formatCurrency = (val) => val ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val) : 'N/A';

  return (
    <Link to={`/scan/${scan.id}`} className="card overflow-hidden hover:shadow-lg transition-shadow group">
      <div className="relative h-32 bg-gradient-to-br from-primary-600 to-primary-800">
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
          <span className="text-white font-bold text-2xl tracking-widest">{scan.licensePlate}</span>
        </div>
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRemove(scan.id); }}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-red-500 hover:bg-red-500 hover:text-white transition-colors group-hover:opacity-100 opacity-0"
          aria-label="Remove from favorites"
        >
          <Star className="w-4 h-4 fill-current" />
        </button>
      </div>
      <div className="p-4 space-y-3">
        <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-1">
          {v?.year} {v?.make} {v?.model}
        </h3>
        {v?.trim && <p className="text-sm text-slate-500 dark:text-slate-400">{v.trim}</p>}
        
        <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-700">
          {v?.color && <span className="flex items-center gap-1">{v.color}</span>}
          {v?.mileage && <span className="flex items-center gap-1">{v.mileage.toLocaleString()} mi</span>}
        </div>

        {v?.marketValue && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400">Est. Value</p>
            <p className="font-bold text-slate-900 dark:text-white">
              {formatCurrency(v.marketValue.low)} - {formatCurrency(v.marketValue.high)}
            </p>
          </div>
        )}

        <p className="text-xs text-slate-400 dark:text-slate-500">
          Saved {formatDistanceToNow(new Date(scan.createdAt), { addSuffix: true })}
        </p>
      </div>
    </Link>
  );
}