import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, User, ShieldAlert, CheckCircle2, Clipboard, FileText, ExternalLink, Calendar, MapPin, Droplets, Hash } from 'lucide-react';
import { UserProfile, MedicalRecord } from '../types';
import { cn } from '../lib/utils';

export default function PatientView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<UserProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      setLoading(true);
      setError(null);

      try {
        const patientDoc = await getDoc(doc(db, 'users', id));
        if (!patientDoc.exists()) {
          setError("Patient not found.");
          setLoading(false);
          return;
        }

        const patientData = patientDoc.data() as UserProfile;
        setPatient(patientData);

        if (!patientData.sharingEnabled) {
          setError("Access Denied: Patient has disabled data sharing.");
          setLoading(false);
          return;
        }

        // Fetch records
        const q = query(
          collection(db, 'records'),
          where('patientId', '==', id)
          // Sort on client to avoid index requirement
        );
        const recordsSnapshot = await getDocs(q);
        const recordsData = recordsSnapshot.docs.map(doc => ({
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

      } catch (err: any) {
        if (err.message?.includes('Missing or insufficient permissions')) {
          setError("Access Denied: Patient has disabled data sharing.");
        } else {
          setError("An error occurred while fetching data.");
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-6 bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-8 text-center bg-white space-y-6">
        <div className="w-24 h-24 bg-red-50 rounded-[2rem] flex items-center justify-center">
          <ShieldAlert className="w-12 h-12 text-red-500" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-gray-900">{error}</h2>
          <p className="text-sm text-gray-500 mt-2 font-medium">Please ask the patient to enable "Sharing" in their dashboard.</p>
        </div>
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-bold shadow-lg shadow-gray-200 transition-all active:scale-95"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex-grow p-5 max-w-md mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-900" />
        </button>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Patient Brief</h1>
      </div>

      {/* Patient Profile Card */}
      {patient && (
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center border-4 border-blue-100">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900">{patient.name}</h2>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-green-500" />
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Verified Patient</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-gray-50 p-3 rounded-2xl">
              <Hash className="w-4 h-4 text-gray-300 mb-1" />
              <p className="text-[9px] font-black text-gray-400 uppercase">Age</p>
              <p className="font-bold text-gray-900 text-sm">{patient.age}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-2xl">
              <Droplets className="w-4 h-4 text-red-300 mb-1" />
              <p className="text-[9px] font-black text-gray-400 uppercase">Blood</p>
              <p className="font-bold text-gray-900 text-sm">{patient.bloodGroup}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-2xl">
              <Calendar className="w-4 h-4 text-blue-300 mb-1" />
              <p className="text-[9px] font-black text-gray-400 uppercase">Profile</p>
              <p className="font-bold text-gray-900 text-sm truncate">{patient.gender}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex gap-3">
             <MapPin className="w-5 h-5 text-gray-300 shrink-0" />
             <p className="text-xs text-gray-500 font-medium italic">{patient.address}</p>
          </div>
        </div>
      )}

      {/* Record Timeline */}
      <div className="space-y-4">
        <h3 className="font-black text-gray-900 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-purple-600" />
          Medical History
        </h3>
        
        <div className="space-y-4">
          {records.length === 0 ? (
            <div className="bg-gray-50 rounded-[2rem] p-10 text-center border border-dashed border-gray-200">
              <p className="text-sm font-bold text-gray-400">No medical records uploaded.</p>
            </div>
          ) : (
            records.map((record, index) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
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
                    </div>
                  </div>
                </div>
                <a 
                  href={record.fileURL} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-3 bg-purple-50 text-purple-600 rounded-2xl hover:bg-purple-100 transition-colors"
                >
                  <ExternalLink className="w-5 h-5" />
                </a>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
