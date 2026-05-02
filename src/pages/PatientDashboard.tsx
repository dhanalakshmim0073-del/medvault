import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { doc, updateDoc, collection, query, where, onSnapshot, addDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { User, Activity, Shield, ShieldOff, Upload, Clock, Droplets, MapPin, Hash, Sparkles, Bell, Plus, CheckCircle2, Circle, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { Reminder } from '../types';

export default function PatientDashboard() {
  const { profile, user } = useAuth();
  const [sharing, setSharing] = useState(profile?.sharingEnabled ?? true);
  const [copied, setCopied] = useState(false);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [newReminder, setNewReminder] = useState('');
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [loadingReminders, setLoadingReminders] = useState(true);

  useEffect(() => {
    if (profile) setSharing(profile.sharingEnabled ?? true);
    
    if (user) {
      const q = query(
        collection(db, 'reminders'),
        where('userId', '==', user.uid)
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Reminder[];
        
        // Sort: pending first, then by date
        data.sort((a, b) => {
          if (a.completed === b.completed) {
            const timeA = a.createdAt?.toMillis?.() || 0;
            const timeB = b.createdAt?.toMillis?.() || 0;
            return timeB - timeA;
          }
          return a.completed ? 1 : -1;
        });
        
        setReminders(data);
        setLoadingReminders(false);
      });
      return () => unsubscribe();
    }
  }, [profile, user]);

  const toggleSharing = async () => {
    if (!user) return;
    const newStatus = !sharing;
    setSharing(newStatus);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        sharingEnabled: newStatus
      });
    } catch (err) {
      setSharing(!newStatus); // Revert on error
    }
  };

  const copyId = () => {
    if (user) {
      navigator.clipboard.writeText(user.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const addReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminder.trim() || !user) return;

    try {
      await addDoc(collection(db, 'reminders'), {
        userId: user.uid,
        title: newReminder,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        completed: false,
        createdAt: serverTimestamp()
      });
      setNewReminder('');
      setShowAddReminder(false);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleReminder = async (id: string, completed: boolean) => {
    try {
      await updateDoc(doc(db, 'reminders', id), {
        completed: !completed
      });
    } catch (err) {
      console.error(err);
    }
  };

  const deleteReminder = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reminders', id));
    } catch (err) {
      console.error(err);
    }
  };

  if (!profile) return null;

  return (
    <div className="flex-grow p-5 max-w-md mx-auto space-y-6 pb-32">
      {/* Header Info */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between px-2"
      >
        <div>
          <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Patient Portal</p>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Active Pulse</h1>
        </div>
        <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center">
          <Activity className="w-6 h-6 text-green-500 animate-pulse" />
        </div>
      </motion.div>

      {/* Healthu AI Assistant Card */}
      <Link to="/patient/healthu">
        <motion.div 
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.98 }}
          className="bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-[32px] p-6 text-white shadow-xl shadow-blue-100 relative overflow-hidden group"
        >
          <div className="absolute -right-6 -bottom-6 opacity-10 group-hover:opacity-20 transition-opacity">
            <Sparkles className="w-32 h-32 rotate-12" />
          </div>
          <div className="relative z-10 space-y-4">
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">AI Online</span>
            </div>
            <div>
              <h2 className="text-xl font-black">Talk to Healthu</h2>
              <p className="text-white/70 text-xs font-medium max-w-[200px]">Ask your AI health assistant about reports, diets, or meds.</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold bg-white/10 w-max px-4 py-2 rounded-xl group-hover:bg-white/20 transition-colors">
              Chat Now
              <Plus className="w-3 h-3" />
            </div>
          </div>
        </motion.div>
      </Link>

      {/* Profile Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 flex flex-col items-center text-center space-y-4 group relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 w-24 h-24 bg-blue-50 rounded-full -mr-12 -mt-12 opacity-50 group-hover:scale-110 transition-transform"></div>
        
        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center border-4 border-blue-50 shadow-inner relative z-10">
          <User className="w-10 h-10 text-blue-600" />
        </div>
        <div className="space-y-1 relative z-10">
          <h2 className="text-2xl font-black text-gray-900 leading-tight">{profile.name}</h2>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center justify-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> ID: {user?.uid.slice(0, 8)}
          </p>
        </div>

        <div className="grid grid-cols-3 w-full gap-2 mt-4 relative z-10">
          <div className="bg-gray-50/50 p-3 rounded-2xl border border-transparent hover:border-gray-100 transition-colors">
            <Hash className="w-4 h-4 text-gray-400 mx-auto mb-1" />
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Age</p>
            <p className="font-black text-gray-900">{profile.age}</p>
          </div>
          <div className="bg-gray-50/50 p-3 rounded-2xl border border-transparent hover:border-gray-100 transition-colors">
            <Droplets className="w-4 h-4 text-red-400 mx-auto mb-1" />
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Blood</p>
            <p className="font-black text-gray-900">{profile.bloodGroup}</p>
          </div>
          <div className="bg-gray-50/50 p-3 rounded-2xl border border-transparent hover:border-gray-100 transition-colors">
            <Activity className="w-4 h-4 text-blue-400 mx-auto mb-1" />
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Gender</p>
            <p className="font-black text-gray-900 truncate">{profile.gender}</p>
          </div>
        </div>
      </motion.div>

      {/* Reminders Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-gray-400" />
            <h3 className="font-bold text-gray-900 text-sm italic">Daily Rituals</h3>
          </div>
          <button 
            onClick={() => setShowAddReminder(!showAddReminder)}
            className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
          >
            <Plus className={cn("w-4 h-4 text-gray-600 transition-transform", showAddReminder && "rotate-45")} />
          </button>
        </div>

        {showAddReminder && (
          <motion.form 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={addReminder}
            className="bg-white p-4 rounded-3xl border-2 border-blue-100 shadow-xl shadow-blue-50 flex gap-2"
          >
            <input
              autoFocus
              type="text"
              value={newReminder}
              onChange={(e) => setNewReminder(e.target.value)}
              placeholder="Take vitamin D..."
              className="flex-grow bg-transparent text-sm font-bold outline-none px-2"
            />
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest">Add</button>
          </motion.form>
        )}

        {loadingReminders ? (
          <div className="flex justify-center p-4">
            <Clock className="w-4 h-4 animate-spin text-gray-300" />
          </div>
        ) : reminders.length === 0 ? (
          <div className="bg-gray-50/30 rounded-[32px] p-8 text-center border-2 border-dashed border-gray-100">
            <p className="text-xs text-gray-400 font-black uppercase tracking-widest">No reminders set</p>
          </div>
        ) : (
          <div className="space-y-2">
            {reminders.map((reminder) => (
              <motion.div
                key={reminder.id}
                layout
                className={cn(
                  "flex items-center gap-4 p-4 rounded-[2rem] border transition-all group",
                  reminder.completed ? "bg-gray-50/50 border-transparent opacity-60" : "bg-white border-gray-100 shadow-sm hover:shadow-md hover:border-blue-100"
                )}
              >
                <button onClick={() => toggleReminder(reminder.id, reminder.completed)}>
                  {reminder.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  ) : (
                    <Circle className="w-6 h-6 text-gray-300" />
                  )}
                </button>
                <div className="flex-grow">
                  <p className={cn("text-sm font-black tracking-tight", reminder.completed ? "text-gray-400 line-through" : "text-gray-900")}>
                    {reminder.title}
                  </p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em]">{reminder.time}</p>
                </div>
                <button 
                  onClick={() => deleteReminder(reminder.id)}
                  className="p-2 text-gray-300 hover:text-red-500 transition-colors md:opacity-0 group-hover:opacity-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* QR Code Section */}
      <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 flex flex-col items-center space-y-6">
        <div className="text-center space-y-1">
          <h3 className="text-lg font-black text-gray-900">Medical Pass</h3>
          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Doctors scan this for history</p>
        </div>
        
        <div className={cn(
          "p-6 rounded-[3rem] border-8 transition-all duration-500",
          sharing ? "bg-white border-blue-500 shadow-2xl shadow-blue-100" : "bg-gray-50 border-gray-200 grayscale opacity-40"
        )}>
          <div className="relative">
            {!sharing && <ShieldOff className="absolute inset-0 m-auto w-12 h-12 text-gray-400 z-10" />}
            <QRCodeSVG value={`${window.location.origin}/doctor/patient/${user?.uid}`} size={160} />
          </div>
        </div>

        <div className="flex flex-col items-center w-full space-y-4 pt-2">
          <div className="flex items-center justify-between bg-gray-50 w-full px-6 py-4 rounded-[2rem] border border-gray-100">
            <div className="flex items-center gap-4">
              {sharing ? <Shield className="w-6 h-6 text-green-500" /> : <ShieldOff className="w-6 h-6 text-gray-400" />}
              <div>
                <p className="text-sm font-black text-gray-900 tracking-tight">Public Presence</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{sharing ? 'On Air' : 'Off Record'}</p>
              </div>
            </div>
            <button 
              onClick={toggleSharing}
              className={cn(
                "relative w-14 h-8 rounded-full transition-colors",
                sharing ? "bg-blue-600" : "bg-gray-200"
              )}
            >
              <div className={cn(
                "absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform shadow-sm",
                sharing ? "translate-x-6" : ""
              )}></div>
            </button>
          </div>

          <button 
            onClick={copyId}
            className="text-[10px] font-black text-blue-600 hover:text-blue-700 uppercase tracking-[0.3em]"
          >
            {copied ? "ID COPIED" : "Copy Shared ID"}
          </button>
        </div>
      </div>

      {/* Floating Footer Navigation */}
      <div className="fixed bottom-8 left-6 right-6 flex gap-3 max-w-md mx-auto z-40">
        <Link 
          to="/patient/upload"
          className="flex-1 bg-black text-white rounded-3xl py-5 flex items-center justify-center gap-3 font-black shadow-2xl shadow-black/20 hover:-translate-y-1 transition-all active:scale-95"
        >
          <Upload className="w-5 h-5 text-blue-400" />
          UPLOAD
        </Link>
        <Link 
          to="/patient/timeline"
          className="flex-1 bg-white border-2 border-gray-100 text-gray-900 rounded-3xl py-5 flex items-center justify-center gap-3 font-black shadow-lg hover:-translate-y-1 transition-all active:scale-95"
        >
          <Clock className="w-5 h-5 text-blue-600" />
          HISTORY
        </Link>
      </div>

      <p className="text-center text-[10px] text-gray-300 font-black uppercase tracking-[0.5em] pt-8">MedVault Secure System</p>
    </div>
  );
}
