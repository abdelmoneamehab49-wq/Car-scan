import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, Edit, Trash2, Share2, Download, Loader2, MapPin, Calendar, Gauge, DollarSign, Tag, Shield, AlertCircle, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function ScanDetail() {
  const { id } = useParams();
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState('');

  const fetchScan = async () => {
    try {
      const res = await api.get(`/scans/${id}`);
      setScan(res.data.scan);
      setNotes(res.data.scan.notes || '');
    } catch (err) {
      toast.error('Scan not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScan();
  }, [id]);

  const handleFavorite = async () => {
    try {
      if (scan.isFavorite) {
        await api.delete(`/scans/${id}/favorite`);
      } else {
        await api.post(`/scans/${id}/favorite`);
      }
      setScan(prev => ({ ...prev, isFavorite: !prev.isFavorite }));
      toast.success(scan.isFavorite ? 'Removed from favorites' : 'Added to favorites');
    } catch (err) {
      toast.error('Failed to update favorite');
    }
  };

  const handleSaveNotes = async () => {
    try {
      await api.put(`/scans/${id}`, { notes });
      setScan(prev => ({ ...prev, notes }));
      setEditingNotes(false);
      toast.success('Notes saved');
    } catch (err) {
      toast.error('Failed to save notes');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this scan permanently?')) return;
    setDeleting(true);
    try {
      await api.delete(`/scans/${id}`);
      toast.success('Scan deleted');
      window.location.href = '/history';
    } catch (err) {
      toast.error('Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await api.get('/users/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `car-scan-${scan.licensePlate}-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Exported');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link to="/history" className="btn-ghost p-2"><ArrowLeft className="w-5 h-5" /></Link>
          <div className="flex-1">
            <Loader2 className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-slate-500 dark:text-slate-400">Loading scan details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!scan) return null;

  const v = scan.vehicleInfo;
  const formatCurrency = (val) => val ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val) : 'N/A';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/history" className="btn-ghost p-2"><ArrowLeft className="w-5 h-5" /></Link>
        <div className="flex-1">
          <p className="text-sm text-slate-500 dark:text-slate-400">Scan Details</p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{v?.year} {v?.make} {v?.model}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleFavorite} className={`btn p-2 ${scan.isFavorite ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`} aria-label={scan.isFavorite ? 'Remove favorite' : 'Add favorite'}>
            <Star className={`w-5 h-5 ${scan.isFavorite ? 'fill-current' : ''}`} />
          </button>
          <button onClick={handleExport} className="btn-ghost p-2"><Download className="w-5 h-5" /></button>
          <button onClick={handleDelete} disabled={deleting} className="btn-ghost p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 className="w-5 h-5" /></button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 px-6 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-4xl font-bold font-mono tracking-widest text-white">{scan.licensePlate}</span>
                <span className="px-3 py-1 bg-white/20 rounded-full text-white font-medium">{scan.state}</span>
                {scan.isFavorite && <span className="flex items-center gap-1 text-yellow-200"><Star className="w-4 h-4 fill-current" /> Favorite</span>}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">{v?.year} {v?.make} {v?.model}</h2>
              <p className="text-primary-100 mt-1">{v?.trim} • {v?.color} • {v?.bodyStyle}</p>
            </div>
            <div className="text-right sm:mt-0">
              <p className="text-3xl font-bold text-white">{formatCurrency(v?.marketValue?.high)}</p>
              <p className="text-primary-100">Estimated Market Value</p>
              <p className="text-primary-200 text-sm mt-1">Range: {formatCurrency(v?.marketValue?.low)} - {formatCurrency(v?.marketValue?.high)}</p>
            </div>
          </div>
        </div>

        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4 border-b border-slate-200 dark:border-slate-700">
          <QuickStat icon={<Gauge className="w-5 h-5" />} label="Mileage" value={v?.mileage ? v.mileage.toLocaleString() + ' mi' : 'N/A'} />
          <QuickStat icon={<Tag className="w-5 h-5" />} label="Fuel Type" value={v?.fuelType} />
          <QuickStat icon={<MapPin className="w-5 h-5" />} label="State" value={scan.state} />
          <QuickStat icon={<Calendar className="w-5 h-5" />} label="Reg. Expires" value={v?.registrationExpiry ? new Date(v.registrationExpiry).toLocaleDateString() : 'N/A'} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <SpecsCard title="Vehicle Specifications" specs={[
            { label: 'VIN', value: v?.vin, mono: true },
            { label: 'Body Style', value: v?.bodyStyle },
            { label: 'Engine', value: v?.engine },
            { label: 'Transmission', value: v?.transmission },
            { label: 'Drivetrain', value: v?.drivetrain },
            { label: 'Fuel Type', value: v?.fuelType },
            { label: 'Color', value: v?.color },
          ]} />

          {v?.specifications && (
            <>
              <SpecsCard title="Dimensions" specs={[
                { label: 'Length', value: v.specifications.dimensions.length },
                { label: 'Width', value: v.specifications.dimensions.width },
                { label: 'Height', value: v.specifications.dimensions.height },
                { label: 'Wheelbase', value: v.specifications.dimensions.wheelbase },
                { label: 'Weight', value: v.specifications.dimensions.weight },
              ]} />
              <SpecsCard title="Performance" specs={[
                { label: 'Horsepower', value: `${v.specifications.performance.horsepower} HP` },
                { label: 'Torque', value: `${v.specifications.performance.torque} lb-ft` },
                { label: '0-60 mph', value: v.specifications.performance.acceleration },
                { label: 'Top Speed', value: v.specifications.performance.topSpeed },
              ]} />
              <SpecsCard title="Fuel Economy" specs={[
                { label: 'City', value: `${v.specifications.fuelEconomy.city} MPG` },
                { label: 'Highway', value: `${v.specifications.fuelEconomy.highway} MPG` },
                { label: 'Combined', value: `${v.specifications.fuelEconomy.combined} MPG` },
              ]} />
            </>
          )}

          {v?.recalls && v.recalls.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2 text-red-600">
                <AlertCircle className="w-5 h-5" />
                Open Recalls ({v.recalls.length})
              </h3>
              <div className="space-y-3">
                {v.recalls.map((recall, i) => (
                  <div key={i} className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="font-medium text-red-800 dark:text-red-300">{recall.title}</h4>
                        <p className="text-sm text-red-700 dark:text-red-400 mt-1">{recall.id}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 text-xs rounded-full ${recall.severity === 'High' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{recall.severity}</span>
                        <span className="px-2 py-0.5 text-xs bg-slate-100 text-slate-800 rounded-full">{recall.status}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Scan Info</h3>
            <dl className="space-y-3">
              <DetailRow label="Source" value={scan.source} />
              <DetailRow label="Scanned" value={formatDistanceToNow(new Date(scan.createdAt), { addSuffix: true })} />
              <DetailRow label="Updated" value={formatDistanceToNow(new Date(scan.updatedAt), { addSuffix: true })} />
              {scan.tags && scan.tags.length > 0 && (
                <DetailRow label="Tags" value={scan.tags.join(', ')} />
              )}
            </dl>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Edit className="w-5 h-5" />
              Notes
            </h3>
            {editingNotes ? (
              <div className="space-y-3">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="input"
                  placeholder="Add notes about this vehicle..."
                />
                <div className="flex gap-2">
                  <button onClick={handleSaveNotes} className="btn-primary flex-1">Save</button>
                  <button onClick={() => { setEditingNotes(false); setNotes(scan.notes || ''); }} className="btn-secondary flex-1">Cancel</button>
                </div>
              </div>
            ) : (
              <div>
                <p className={scan.notes ? 'text-slate-600 dark:text-slate-400' : 'text-slate-400 dark:text-slate-500 italic'}>
                  {scan.notes || 'No notes yet. Click to add.'}
                </p>
                <button onClick={() => setEditingNotes(true)} className="btn-ghost mt-3 w-full justify-start">
                  {scan.notes ? 'Edit Notes' : 'Add Notes'}
                </button>
              </div>
            )}
          </div>

          {scan.imageUrl && (
            <div className="card p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Vehicle Image</h3>
              <img src={scan.imageUrl} alt={`${v?.year} ${v?.make} ${v?.model}`} className="rounded-lg max-h-64 w-full object-cover" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function QuickStat({ icon, label, value }) {
  return (
    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm mb-1">
        {icon}
        <span className="font-medium">{label}</span>
      </div>
      <p className="text-lg font-bold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

function SpecsCard({ title, specs }) {
  return (
    <div className="card p-6">
      <h3 className="font-semibold text-slate-900 dark:text-white mb-4">{title}</h3>
      <dl className="space-y-3">
        {specs.map((spec, i) => (
          <div key={i} className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
            <dt className="text-slate-500 dark:text-slate-400 text-sm mb-1 sm:mb-0">{spec.label}</dt>
            <dd className={`font-medium text-slate-900 dark:text-white text-sm ${spec.mono ? 'font-mono' : ''}`}>{spec.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <dt className="text-slate-500 dark:text-slate-400 text-sm mb-1 sm:mb-0">{label}</dt>
      <dd className="font-medium text-slate-900 dark:text-white text-sm">{value}</dd>
    </div>
  );
}