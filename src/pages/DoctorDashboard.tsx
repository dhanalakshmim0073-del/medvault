import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'motion/react';
import { Search, User, ShieldCheck, QrCode, ArrowRight, Camera, X } from 'lucide-react';
import QRScanner from '../components/QRScanner';

export default function DoctorDashboard() {
  const { profile } = useAuth();
  const [patientId, setPatientId] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  const handleScanSuccess = (decodedText: string) => {
    // If it's a URL, extract the ID (last part)
    if (decodedText.startsWith(window.location.origin)) {
      const parts = decodedText.split('/');
      const id = parts[parts.length - 1];
      navigate(`/doctor/patient/${id}`);
    } else {
      // Direct ID
      navigate(`/doctor/patient/${decodedText}`);
    }
    setIsScanning(false);
  };

  if (!profile) return null;

  return (
    <div className="flex-grow p-6 max-w-md mx-auto space-y-8 pb-32">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-1"
      >
        <span className="text-blue-600 text-[10px] font-black uppercase tracking-[0.2em]">Medical Portal</span>
        <h1 className="text-4xl font-black text-gray-900 tracking-tight">Dr. {profile.name.split(' ')[0]}</h1>
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] leading-none mt-1">{profile.degree || 'MedVault Pro'}</p>
      </motion.div>

      <AnimatePresence>
        {isScanning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black backdrop-blur-xl p-6 flex flex-col items-center justify-center space-y-8"
          >
            <motion.button 
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              onClick={() => setIsScanning(false)}
              className="absolute top-10 right-10 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </motion.button>
            
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-purple-600 rounded-3xl mx-auto flex items-center justify-center shadow-2xl shadow-purple-500/40">
                <Camera className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-black text-white px-8">Point at Patient Pass</h3>
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] px-10">Scan the QR code to verify identity</p>
            </div>
            
            <div className="w-full max-w-xs relative">
              <div className="absolute -inset-2 border-2 border-purple-500 rounded-[3rem] animate-pulse"></div>
              <QRScanner onScanSuccess={handleScanSuccess} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6">
        <div className="bg-white rounded-[3rem] p-8 shadow-sm border border-gray-100 space-y-8 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-32 h-32 bg-purple-50 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-110 transition-transform"></div>
          
          <div className="flex items-center gap-5 relative z-10">
            <div className="w-16 h-16 bg-purple-600 rounded-[2rem] flex items-center justify-center shadow-xl shadow-purple-200">
              <QrCode className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900">Access Records</h2>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest tracking-[0.2em]">Instant History</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 relative z-10">
            <button
              onClick={() => setIsScanning(true)}
              className="w-full py-6 bg-gray-50 hover:bg-gray-100 border-2 border-dashed border-gray-200 rounded-[2rem] flex flex-col items-center justify-center gap-3 transition-all active:scale-95 group/btn"
            >
              <Camera className="w-7 h-7 text-purple-600 group-hover/btn:scale-110 transition-transform" />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Launch Scanner</span>
            </button>
            
            <div className="flex items-center gap-6 py-2">
              <div className="h-px bg-gray-100 flex-grow"></div>
              <span className="text-[10px] font-black text-gray-200 uppercase tracking-[0.3em]">Manual Entry</span>
              <div className="h-px bg-gray-100 flex-grow"></div>
            </div>

            <form onSubmit={handleSearch} className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  placeholder="Patient UID code..."
                  className="w-full bg-gray-50 border-transparent border-2 focus:border-purple-600 focus:bg-white rounded-[2rem] py-5 px-8 font-black text-gray-900 transition-all outline-none placeholder:text-gray-300"
                />
                <Search className="absolute right-8 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
              </div>

              <button
                type="submit"
                disabled={!patientId.trim()}
                className="w-full py-5 bg-black text-white rounded-[2rem] font-black shadow-2xl shadow-black/10 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-20"
              >
                GO TO RECORDS
                <ArrowRight className="w-5 h-5 text-purple-400" />
              </button>
            </form>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <motion.div 
            whileHover={{ y: -4 }}
            className="bg-blue-50/30 p-8 rounded-[2.5rem] border border-blue-100/50 flex flex-col items-center text-center space-y-1"
          >
            <h3 className="text-blue-600 font-black text-4xl">0</h3>
            <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Daily Case</p>
          </motion.div>
          <motion.div 
            whileHover={{ y: -4 }}
            className="bg-purple-50/30 p-8 rounded-[2.5rem] border border-purple-100/50 flex flex-col items-center text-center space-y-1"
          >
            <h3 className="text-purple-600 font-black text-4xl">0</h3>
            <p className="text-[9px] font-black text-purple-400 uppercase tracking-widest">Verified</p>
          </motion.div>
        </div>
      </div>

      <div className="bg-gray-900 rounded-[3rem] p-8 shadow-2xl relative overflow-hidden">
        <ShieldCheck className="absolute -right-6 -bottom-6 w-32 h-32 text-white/5 rotate-12" />
        <div className="relative z-10">
          <h3 className="font-black text-white text-lg mb-2">Patient Confidentiality</h3>
          <p className="text-xs text-gray-500 leading-relaxed font-bold uppercase tracking-tight">
            Verify identity physically before accessing records. Consultations are logged.
          </p>
        </div>
      </div>
      
      <p className="text-center text-[10px] text-gray-300 font-black uppercase tracking-[0.5em] pt-8 italic">Secure MD Portal</p>
    </div>
  );
}
