import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Activity, User, ShieldCheck } from 'lucide-react';
import { auth } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../lib/utils';

export default function Navbar() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-50 shadow-sm">
      <div className="max-w-md mx-auto flex items-center justify-between">
        <Link to={profile?.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard'} className="flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-gray-900 tracking-tight">MedVault</span>
        </Link>

        <div className="flex items-center gap-4">
          <div className={cn(
            "text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border",
            profile?.role === 'patient' ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-purple-50 text-purple-600 border-purple-100"
          )}>
            {profile?.role}
          </div>
          <button 
            onClick={handleLogout}
            className="text-gray-400 hover:text-red-500 transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
}
