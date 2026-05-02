import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { ShieldCheck, User, Stethoscope } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function LoginPage() {
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        // Create initial user doc for new Google user
        await setDoc(doc(db, 'users', user.uid), {
          id: user.uid,
          email: user.email,
          name: user.displayName || 'Google User',
          role,
          onboarded: false,
          createdAt: serverTimestamp(),
        });
        navigate('/onboarding');
      } else {
        const userData = userDoc.data();
        if (userData?.onboarded) {
          navigate(userData.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
        } else {
          navigate('/onboarding');
        }
      }
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('⚠️ ACTION REQUIRED: Enable "Google" as a provider in your Firebase Console (Authentication > Sign-in method) to use this feature.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let userCredential;
      if (isLogin) {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      } else {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Create initial user doc
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          id: userCredential.user.uid,
          email,
          name,
          role,
          onboarded: false,
          createdAt: serverTimestamp(),
        });
      }

      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      const userData = userDoc.data();
      
      if (!userData?.onboarded) {
        navigate('/onboarding');
      } else if (userData?.role === 'patient') {
        navigate('/patient/dashboard');
      } else {
        navigate('/doctor/dashboard');
      }
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('⚠️ ACTION REQUIRED: You must enable "Email/Password" in your Firebase Console (Authentication > Sign-in method) for this manual login to work.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-6 bg-white shrink-0">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-6"
      >
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-200">
            <ShieldCheck className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">MedVault</h1>
          <p className="mt-2 text-gray-500 text-sm">Your portable digital health record system</p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
            <button
              onClick={() => setRole('patient')}
              className={cn(
                "flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all",
                role === 'patient' ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:bg-gray-200"
              )}
            >
              <User className="w-4 h-4" />
              Patient
            </button>
            <button
              onClick={() => setRole('doctor')}
              className={cn(
                "flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all",
                role === 'doctor' ? "bg-white text-purple-600 shadow-sm" : "text-gray-500 hover:bg-gray-200"
              )}
            >
              <Stethoscope className="w-4 h-4" />
              Doctor
            </button>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3.5 border-2 border-gray-100 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-all active:scale-95"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-4 py-2">
            <div className="h-px bg-gray-100 flex-grow"></div>
            <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">OR</span>
            <div className="h-px bg-gray-100 flex-grow"></div>
          </div>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border-transparent focus:bg-white focus:ring-0 focus:border-blue-600 border-2 rounded-xl transition-all outline-none"
                placeholder="John Doe"
              />
            </div>
          )}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border-transparent focus:bg-white focus:ring-0 focus:border-blue-600 border-2 rounded-xl transition-all outline-none"
              placeholder="name@example.com"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border-transparent focus:bg-white focus:ring-0 focus:border-blue-600 border-2 rounded-xl transition-all outline-none"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-50 p-3 rounded-lg border border-red-100">
              <p className="text-red-600 text-[11px] text-center font-bold tracking-tight">{error}</p>
            </div>
          )}

          <button
            disabled={loading}
            className={cn(
              "w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transition-all active:scale-95",
              role === 'patient' ? "bg-blue-600 shadow-blue-100 hover:bg-blue-700" : "bg-purple-600 shadow-purple-100 hover:bg-purple-700"
            )}
          >
            {loading ? "Processing..." : isLogin ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div className="text-center pb-8">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-gray-500 text-sm font-medium hover:text-blue-600 transition-colors"
          >
            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
