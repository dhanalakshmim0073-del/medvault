import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, FileText, Clipboard, ExternalLink, Filter, Calendar } from 'lucide-react';
import { MedicalRecord, RecordType } from '../types';
import { cn } from '../lib/utils';

export default function PatientTimeline() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [filter, setFilter] = useState<RecordType | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'records'),
      where('patientId', '==', auth.currentUser.uid)
      // Sorting on client to avoid index requirement
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const recordsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MedicalRecord[];
      
      // Sort on client: latest first
      recordsData.sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeB - timeA;
      });
      
      setRecords(recordsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredRecords = filter === 'all' ? records : records.filter(r => r.type === filter);

  return (
    <div className="flex-grow p-5 max-w-md mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ChevronLeft className="w-6 h-6 text-gray-900" />
          </button>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Timeline</h1>
        </div>
        <div className="flex p-1 bg-gray-100 rounded-xl">
           <button 
            onClick={() => setFilter('all')}
            className={cn("px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all uppercase", filter === 'all' ? "bg-white text-gray-900 shadow-sm" : "text-gray-500")}
           >All</button>
           <button 
            onClick={() => setFilter('prescription')}
            className={cn("px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all uppercase", filter === 'prescription' ? "bg-white text-blue-600 shadow-sm" : "text-gray-500")}
           >Rx</button>
           <button 
            onClick={() => setFilter('report')}
            className={cn("px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all uppercase", filter === 'report' ? "bg-white text-purple-600 shadow-sm" : "text-gray-500")}
           >Labs</button>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="py-20 text-center space-y-4 bg-white rounded-[2rem] border border-dashed border-gray-200">
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto">
              <Calendar className="w-8 h-8 text-gray-300" />
            </div>
            <div>
              <p className="font-bold text-gray-900">No records found</p>
              <p className="text-xs text-gray-500 mt-1">Start by uploading your medical history.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredRecords.map((record, index) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center",
                      record.type === 'prescription' ? "bg-blue-50 text-blue-600" : "bg-purple-50 text-purple-600"
                    )}>
                      {record.type === 'prescription' ? <Clipboard className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm">{record.fileName}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn(
                          "text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border",
                          record.type === 'prescription' ? "border-blue-100 text-blue-500" : "border-purple-100 text-purple-500"
                        )}>
                          {record.type}
                        </span>
                        <span className="text-[10px] text-gray-400 font-medium">
                          {record.createdAt?.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  </div>
                  <a 
                    href={record.fileURL} 
                    target="_blank" 
                    rel="noreferrer"
                    className="p-3 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors text-gray-900"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
