import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, storage, db } from '../lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { FileUp, Clipboard, FileText, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { RecordType } from '../types';

export default function PatientUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<RecordType>('prescription');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !auth.currentUser) return;
    setLoading(true);

    try {
      const timestamp = Date.now();
      const storageRef = ref(storage, `records/${auth.currentUser.uid}/${timestamp}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const fileURL = await getDownloadURL(snapshot.ref);

      await addDoc(collection(db, 'records'), {
        patientId: auth.currentUser.uid,
        fileURL,
        type,
        fileName: file.name,
        createdAt: serverTimestamp(),
      });

      setSuccess(true);
      setTimeout(() => navigate('/patient/dashboard'), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-6 bg-white animate-in fade-in duration-500">
        <CheckCircle2 className="w-20 h-20 text-green-500 mb-4" />
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Upload Complete!</h2>
        <p className="text-gray-500 text-sm mt-2">Redirecting to your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex-grow p-6 max-w-md mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-900" />
        </button>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Upload Record</h1>
      </div>

      <form onSubmit={handleFileUpload} className="space-y-6">
        <div className="space-y-3">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Record Type</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('prescription')}
              className={cn(
                "flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all",
                type === 'prescription' ? "border-blue-600 bg-blue-50 text-blue-600" : "border-gray-100 bg-white text-gray-400"
              )}
            >
              <Clipboard className="w-8 h-8" />
              <span className="text-sm font-bold">Prescription</span>
            </button>
            <button
              type="button"
              onClick={() => setType('report')}
              className={cn(
                "flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all",
                type === 'report' ? "border-blue-600 bg-blue-50 text-blue-600" : "border-gray-100 bg-white text-gray-400"
              )}
            >
              <FileText className="w-8 h-8" />
              <span className="text-sm font-bold">Lab Report</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Select File</label>
          <div className="relative group">
            <input
              type="file"
              required
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              accept="image/*,application/pdf"
            />
            <div className={cn(
              "border-2 border-dashed rounded-[2rem] p-10 flex flex-col items-center justify-center gap-4 transition-all",
              file ? "border-blue-600 bg-blue-50" : "border-gray-200 bg-gray-50 group-hover:border-blue-400"
            )}>
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center">
                <FileUp className={cn("w-8 h-8 transition-colors", file ? "text-blue-600" : "text-gray-300")} />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-gray-900">{file ? file.name : "Tap to browse files"}</p>
                <p className="text-[10px] text-gray-500 mt-1 uppercase font-black">Images or PDFs up to 10MB</p>
              </div>
            </div>
          </div>
        </div>

        <button
          disabled={!file || loading}
          className="w-full py-5 bg-blue-600 text-white rounded-[2rem] font-black text-xl shadow-xl shadow-blue-100 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
        >
          {loading ? "Uploading..." : "Save Record"}
        </button>
      </form>
    </div>
  );
}
