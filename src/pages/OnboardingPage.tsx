import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { User, ClipboardList, MapPin, Hash, Droplets, GraduationCap } from 'lucide-react';

export default function OnboardingPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Patient Fields
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [bloodGroup, setBloodGroup] = useState('A+');
  const [address, setAddress] = useState('');

  // Doctor Fields
  const [degree, setDegree] = useState('');
  const [docAddress, setDocAddress] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    setLoading(true);

    try {
      const userRef = doc(db, 'users', user.uid);
      if (profile.role === 'patient') {
        await updateDoc(userRef, {
          onboarded: true,
          age: parseInt(age),
          gender,
          bloodGroup,
          address,
          sharingEnabled: true
        });
        navigate('/patient/dashboard');
      } else {
        await updateDoc(userRef, {
          onboarded: true,
          degree,
          address: docAddress
        });
        navigate('/doctor/dashboard');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex flex-col p-6 max-w-md mx-auto">
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-6"
      >
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Complete Your Profile</h1>
          <p className="text-gray-500 text-sm">Help us personalize your health journey.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          {profile?.role === 'patient' ? (
            <>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-1">
                    <Hash className="w-3 h-3" /> AGE
                  </label>
                  <input
                    type="number"
                    required
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-blue-600 transition-all font-medium"
                    placeholder="Enter your age"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-1">
                      <User className="w-3 h-3" /> GENDER
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-blue-600 transition-all font-medium appearance-none"
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-1">
                      <Droplets className="w-3 h-3" /> BLOOD
                    </label>
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-blue-600 transition-all font-medium appearance-none"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                        <option key={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-1">
                    <MapPin className="w-3 h-3" /> ADDRESS
                  </label>
                  <textarea
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-blue-600 transition-all font-medium min-h-[100px]"
                    placeholder="Residential address"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-1">
                    <GraduationCap className="w-3 h-3" /> DEGREE / SPECIALIZATION
                  </label>
                  <input
                    type="text"
                    required
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-purple-600 transition-all font-medium"
                    placeholder="MBBS, MD Cardiology, etc."
                  />
                </div>

                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-1">
                    <MapPin className="w-3 h-3" /> CLINIC ADDRESS
                  </label>
                  <textarea
                    required
                    value={docAddress}
                    onChange={(e) => setDocAddress(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-purple-600 transition-all font-medium min-h-[100px]"
                    placeholder="Clinic or hospital address"
                  />
                </div>
              </div>
            </>
          )}

          <button
            disabled={loading}
            className={cn(
              "w-full py-4 rounded-2xl text-white font-black text-lg shadow-xl shadow-blue-100 transition-all active:scale-95 disabled:opacity-50",
              profile?.role === 'patient' ? "bg-blue-600 hover:bg-blue-700" : "bg-purple-600 hover:bg-purple-700"
            )}
          >
            {loading ? "Saving..." : "Start MedVault"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
