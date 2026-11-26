import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Camera, Loader2, AlertCircle, CheckCircle, MapPin, Calendar, Gauge, DollarSign, Tag, Shield, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

const STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC'
];

export default function Scanner() {
  const navigate = useNavigate();
  const [plate, setPlate] = useState('');
  const [state, setState] = useState('CA');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const formatPlate = (value) => {
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    setPlate(cleaned);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/scans', { licensePlate: plate, state });
      setResult(res.data.scan);
      toast.success(res.data.isNew ? 'New scan saved!' : 'Scan updated!');
      navigate(`/scan/${res.data.scan.id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to scan plate';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPlate('');
    setResult(null);
    setError('');
  };

  if (result) {
    return <ScanResult scan={result} onNewScan={handleClear} />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">
          License Plate Scanner
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Enter a license plate to look up vehicle information
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="plate" className="label">License Plate</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                id="plate"
                type="text"
                value={plate}
                onChange={(e) => formatPlate(e.target.value)}
                placeholder="ABC1234"
                className="input pl-10 text-center text-xl font-mono tracking-widest uppercase"
                maxLength={8}
                required
                disabled={loading}
                autoFocus
              />
            </div>
          </div>
          <div>
            <label htmlFor="state" className="label">State</label>
            <select
              id="state"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="input appearance-none bg-white dark:bg-slate-800"
              disabled={loading}
            >
              {STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !plate.trim()}
          className="btn-primary w-full py-3 text-lg gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Scanning...
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Scan Plate
            </>
          )}
        </button>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          Demo mode: Returns simulated vehicle data. Real API integration available.
        </p>
      </form>

      <div className="card p-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Info className="w-5 h-5 text-primary-600" />
          How it works
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <MapPin className="w-4 h-4 text-primary-600" />
            </div>
            <div>
              <h4 className="font-medium text-slate-900 dark:text-white mb-1">Enter Plate</h4>
              Type the license plate and select the state
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <Shield className="w-4 h-4 text-primary-600" />
            </div>
            <div>
              <h4 className="font-medium text-slate-900 dark:text-white mb-1">Lookup</h4>
              We query vehicle databases for details
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-4 h-4 text-primary-600" />
            </div>
            <div>
              <h4 className="font-medium text-slate-900 dark:text-white mb-1">Results</h4>
              View specs, value, recalls & history
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScanResult({ scan, onNewScan }) {
  const v = scan.vehicleInfo;
  const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="card overflow-hidden">
        <div className="bg-primary-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">{v.year} {v.make} {v.model}</h2>
              <p className="text-primary-100">{v.trim} • {v.color}</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-white">{scan.licensePlate}</p>
              <p className="text-primary-100">{scan.state}</p>
            </div>
          </div>
        </div>
        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={<Gauge className="w-5 h-5" />} label="Mileage" value={v.mileage ? v.mileage.toLocaleString() + ' mi' : 'N/A'} />
          <StatCard icon={<DollarSign className="w-5 h-5" />} label="Est. Value" value={v.marketValue ? `${formatCurrency(v.marketValue.low)} - ${formatCurrency(v.marketValue.high)}` : 'N/A'} />
          <StatCard icon={<Tag className="w-5 h-5" />} label="Fuel" value={v.fuelType} />
          <StatCard icon={<Calendar className="w-5 h-5" />} label="Reg. Expires" value={v.registrationExpiry ? new Date(v.registrationExpiry).toLocaleDateString() : 'N/A'} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <SpecsSection title="Vehicle Specifications" specs={[
            { label: 'Body Style', value: v.bodyStyle },
            { label: 'Engine', value: v.engine },
            { label: 'Transmission', value: v.transmission },
            { label: 'Drivetrain', value: v.drivetrain },
            { label: 'VIN', value: v.vin, mono: true },
          ]} />

          {v.specifications && (
            <SpecsSection title="Dimensions & Performance" specs={[
              { label: 'Length × Width × Height', value: `${v.specifications.dimensions.length} × ${v.specifications.dimensions.width} × ${v.specifications.dimensions.height}` },
              { label: 'Wheelbase', value: v.specifications.dimensions.wheelbase },
              { label: 'Weight', value: v.specifications.dimensions.weight },
              { label: 'Horsepower', value: `${v.specifications.performance.horsepower} HP` },
              { label: 'Torque', value: `${v.specifications.performance.torque} lb-ft` },
              { label: '0-60 mph', value: v.specifications.performance.acceleration },
              { label: 'Top Speed', value: v.specifications.performance.topSpeed },
              { label: 'MPG (City/Hwy/Combined)', value: `${v.specifications.fuelEconomy.city}/${v.specifications.fuelEconomy.highway}/${v.specifications.fuelEconomy.combined}` },
            ]} />
          )}

          {v.recalls && v.recalls.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2 text-red-600">
                <Shield className="w-5 h-5" />
                Open Recalls ({v.recalls.length})
              </h3>
              <div className="space-y-3">
                {v.recalls.map((recall, i) => (
                  <div key={i} className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <h4 className="font-medium text-red-800 dark:text-red-300">{recall.title}</h4>
                    <p className="text-sm text-red-700 dark:text-red-400 mt-1">{recall.id} • {recall.severity} • {recall.status}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Actions</h3>
            <div className="space-y-2">
              <button className="btn-secondary w-full justify-start gap-3" onClick={onNewScan}>
                <Search className="w-5 h-5" />
                New Scan
              </button>
              <button className="btn-outline w-full justify-start gap-3">
                <Camera className="w-5 h-5" />
                Scan from Photo
              </button>
              <button className="btn-ghost w-full justify-start gap-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                <Shield className="w-5 h-5" />
                Report Issue
              </button>
            </div>
          </div>

          {scan.notes && (
            <div className="card p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Notes</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">{scan.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm mb-1">
        {icon}
        <span className="font-medium">{label}</span>
      </div>
      <p className="text-xl font-bold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

function SpecsSection({ title, specs }) {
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