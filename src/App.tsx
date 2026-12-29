/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Moon, 
  Sun, 
  BookOpen, 
  Code, 
  Brain, 
  Database, 
  Cpu, 
  BarChart, 
  Globe, 
  Heart, 
  ChevronRight,
  GraduationCap,
  LayoutGrid,
  List,
  Filter,
  X,
  ArrowLeft,
  CheckCircle2,
  CheckCircle,
  Layout,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  PlayCircle,
  FileText,
  MessageSquare,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User as UserIcon,
  LogOut,
  Plus,
  Upload,
  Trophy,
  Image,
  Sparkles,
  Zap,
  Info,
  Github,
  Twitter,
  Linkedin,
  ExternalLink,
  ChevronRightCircle,
  ShieldCheck,
  Users,
  Rocket
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { GoogleGenAI, Type } from "@google/genai";

interface Topic {
  topic: string;
  video: string;
}

interface Unit {
  name: string;
  topics: Topic[];
}

interface Subject {
  id: string;
  title: string;
  semester: number;
  units: Unit[];
}

interface SuggestedVideo {
  title: string;
  url: string;
  thumbnail: string;
}

interface MCQ {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

interface LearningContent {
  concept: string;
  keyTakeaways: string[];
  realWorldExample: string;
  visualPrompt: string;
  practice: MCQ[];
}

interface User {
  name: string;
  email: string;
  role: 'student' | 'teacher';
  bookmarks?: string[];
  completedTopics?: string[];
}

// Helper to get icon and color based on ID
const getSubjectMeta = (id: string) => {
  const meta: Record<string, { icon: React.ReactNode, color: string, description: string }> = {
    'dmgt': { icon: <BarChart size={24} />, color: 'bg-blue-500', description: 'Foundational mathematics for computer science and engineering.' },
    'ai': { icon: <Brain size={24} />, color: 'bg-purple-500', description: 'Introduction to intelligent agents and machine learning basics.' },
    'adsa': { icon: <Code size={24} />, color: 'bg-emerald-500', description: 'Complex data structures and efficient algorithm design.' },
    'oops-java': { icon: <Cpu size={24} />, color: 'bg-orange-500', description: 'Core concepts of OOP using the Java programming language.' },
    'python': { icon: <Code size={24} />, color: 'bg-yellow-500', description: 'Versatile programming with Python for data science and automation.' },
    'evs': { icon: <Globe size={24} />, color: 'bg-green-500', description: 'Understanding ecological systems and sustainable engineering.' },
    'uhv': { icon: <Heart size={24} />, color: 'bg-rose-500', description: 'Ethics, values, and professional conduct in engineering.' },
    'mefa': { icon: <BarChart size={24} />, color: 'bg-indigo-500', description: 'Economic principles and financial management for engineers.' },
    'ps': { icon: <BarChart size={24} />, color: 'bg-cyan-500', description: 'Statistical methods and probability theory for data analysis.' },
    'ml': { icon: <Brain size={24} />, color: 'bg-violet-500', description: 'Advanced algorithms that learn from and make predictions on data.' },
    'dbms': { icon: <Database size={24} />, color: 'bg-blue-600', description: 'Design, implementation, and management of relational databases.' },
    'dlco': { icon: <Cpu size={24} />, color: 'bg-slate-600', description: 'Hardware fundamentals and computer architecture.' }
  };
  return meta[id] || { icon: <BookOpen size={24} />, color: 'bg-slate-500', description: 'Engineering subject curriculum and study materials.' };
};

const AuthModal = ({ isOpen, onClose, onAuthSuccess }: { isOpen: boolean, onClose: () => void, onAuthSuccess: (user: User) => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isLogin && !formData.name) {
      setError('Please enter your name');
      return;
    }
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    // Mock auth logic
    if (isLogin) {
      const savedUsers = JSON.parse(localStorage.getItem('engilearn_all_users') || '[]');
      const user = savedUsers.find((u: any) => u.email === formData.email && u.password === formData.password);
      if (user) {
        setIsSuccess(true);
        setTimeout(() => {
          onAuthSuccess({ name: user.name, email: user.email, role: user.role });
          onClose();
        }, 1500);
      } else {
        setError('Invalid email or password');
      }
    } else {
      const savedUsers = JSON.parse(localStorage.getItem('engilearn_all_users') || '[]');
      if (savedUsers.some((u: any) => u.email === formData.email)) {
        setError('Email already exists');
        return;
      }
      const newUser = { ...formData, role };
      savedUsers.push(newUser);
      localStorage.setItem('engilearn_all_users', JSON.stringify(savedUsers));
      
      setIsSuccess(true);
      setTimeout(() => {
        onAuthSuccess({ name: newUser.name, email: newUser.email, role: newUser.role });
        onClose();
      }, 1500);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl overflow-hidden border border-slate-200/50 dark:border-slate-800/50"
          >
            {isSuccess ? (
              <div className="p-16 text-center">
                <motion.div
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", damping: 12 }}
                  className="w-24 h-24 bg-green-500 rounded-3xl flex items-center justify-center text-white mx-auto mb-8 shadow-2xl shadow-green-500/30"
                >
                  <CheckCircle2 size={48} />
                </motion.div>
                <h2 className="text-3xl font-display font-bold mb-4">Welcome to EngiLearn!</h2>
                <p className="text-slate-500 dark:text-slate-400 text-lg">Preparing your personalized dashboard...</p>
              </div>
            ) : (
              <div className="p-10 sm:p-12">
                <div className="flex justify-between items-start mb-10">
                  <div>
                    <h2 className="text-4xl font-display font-bold tracking-tight">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
                      {isLogin ? 'Sign in to continue your learning journey' : 'Create an account to start learning'}
                    </p>
                  </div>
                  <button onClick={onClose} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all active:scale-90">
                    <X size={20} />
                  </button>
                </div>

                <div className="flex p-1.5 bg-slate-100/50 dark:bg-slate-800/50 rounded-2xl mb-10 border border-slate-200/50 dark:border-slate-700/50">
                  <button
                    onClick={() => setIsLogin(true)}
                    className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${isLogin ? 'bg-white dark:bg-slate-700 shadow-lg text-brand-600 dark:text-brand-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => setIsLogin(false)}
                    className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${!isLogin ? 'bg-white dark:bg-slate-700 shadow-lg text-brand-600 dark:text-brand-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  >
                    Sign Up
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {!isLogin && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
                      <div className="relative group">
                        <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={18} />
                        <input
                          type="text"
                          placeholder="John Doe"
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent focus:border-brand-500/20 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/5 rounded-2xl outline-none transition-all font-medium"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={18} />
                      <input
                        type="email"
                        placeholder="john@example.com"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent focus:border-brand-500/20 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/5 rounded-2xl outline-none transition-all font-medium"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Password</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={18} />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="w-full pl-12 pr-12 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent focus:border-brand-500/20 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/5 rounded-2xl outline-none transition-all font-medium"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {!isLogin && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Select Your Role</label>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setRole('student')}
                          className={`py-4 rounded-2xl border-2 font-bold transition-all flex items-center justify-center gap-2 ${role === 'student' ? 'border-brand-500 bg-brand-50/50 text-brand-600 dark:bg-brand-900/20 dark:text-brand-400' : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-200'}`}
                        >
                          <UserIcon size={18} /> Student
                        </button>
                        <button
                          type="button"
                          onClick={() => setRole('teacher')}
                          className={`py-4 rounded-2xl border-2 font-bold transition-all flex items-center justify-center gap-2 ${role === 'teacher' ? 'border-brand-500 bg-brand-50/50 text-brand-600 dark:bg-brand-900/20 dark:text-brand-400' : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-200'}`}
                        >
                          <ShieldCheck size={18} /> Teacher
                        </button>
                      </div>
                    </div>
                  )}

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm font-bold rounded-2xl border border-red-100 dark:border-red-900/30 flex items-center gap-2"
                    >
                      <AlertCircle size={18} /> {error}
                    </motion.div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-4 bg-brand-500 text-white rounded-2xl font-bold hover:bg-brand-600 transition-all shadow-xl shadow-brand-500/25 active:scale-[0.98] mt-4"
                  >
                    {isLogin ? 'Sign In to Dashboard' : 'Create My Account'}
                  </button>

                  <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase font-bold tracking-widest">
                      <span className="bg-white dark:bg-slate-900 px-4 text-slate-400">Or continue with</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="w-full py-4 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Google
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const PracticeSection = ({ practice }: { practice: MCQ[] }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number | null>>({});
  const [showAnswers, setShowAnswers] = useState<Record<number, boolean>>({});

  const handleOptionClick = (qIdx: number, oIdx: number) => {
    if (showAnswers[qIdx]) return;
    setSelectedAnswers({ ...selectedAnswers, [qIdx]: oIdx });
  };

  const handleCheckAnswer = (qIdx: number) => {
    if (selectedAnswers[qIdx] === undefined) return;
    setShowAnswers({ ...showAnswers, [qIdx]: true });
  };

  return (
    <div className="space-y-8">
      {practice.map((item, qIdx) => (
        <div key={qIdx} className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-700/50">
          <h4 className="text-lg font-bold mb-4 flex gap-3">
            <span className="w-8 h-8 bg-brand-500 text-white rounded-full flex items-center justify-center shrink-0 text-sm">{qIdx + 1}</span>
            {item.question}
          </h4>
          <div className="grid grid-cols-1 gap-3 mb-6">
            {item.options.map((option, oIdx) => {
              const isSelected = selectedAnswers[qIdx] === oIdx;
              const isCorrect = item.answer === oIdx;
              const isShown = showAnswers[qIdx];
              
              let bgColor = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800';
              if (isSelected && !isShown) bgColor = 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400';
              if (isShown) {
                if (isCorrect) bgColor = 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400';
                else if (isSelected) bgColor = 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400';
              }

              return (
                <button
                  key={oIdx}
                  onClick={() => handleOptionClick(qIdx, oIdx)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all font-medium text-sm ${bgColor}`}
                >
                  {option}
                </button>
              );
            })}
          </div>
          {!showAnswers[qIdx] ? (
            <button
              onClick={() => handleCheckAnswer(qIdx)}
              disabled={selectedAnswers[qIdx] === undefined}
              className="px-6 py-2 bg-brand-500 text-white rounded-xl font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-600 transition-colors"
            >
              Check Answer
            </button>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-2xl text-sm font-medium ${selectedAnswers[qIdx] === item.answer ? 'bg-green-50 dark:bg-green-900/10 text-green-600 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400'}`}
            >
              <p className="font-bold mb-1">{selectedAnswers[qIdx] === item.answer ? 'Correct!' : 'Incorrect'}</p>
              <p className="opacity-80">{item.explanation}</p>
            </motion.div>
          )}
        </div>
      ))}
    </div>
  );
};

const QuizSystem = ({ questions, onComplete, onExit }: { questions: MCQ[], onComplete: (score: number) => void, onExit: () => void }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  const handleSelect = (optionIdx: number) => {
    if (selectedAnswers[currentIdx] !== undefined) return;
    setSelectedAnswers({ ...selectedAnswers, [currentIdx]: optionIdx });
  };

  const nextQuestion = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      const finalScore = questions.reduce((acc, q, idx) => {
        return acc + (selectedAnswers[idx] === q.answer ? 1 : 0);
      }, 0);
      setScore(finalScore);
      setShowResults(true);
      onComplete(finalScore);
    }
  };

  if (showResults) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-12 text-center border border-slate-200 dark:border-slate-800 shadow-xl max-w-2xl mx-auto"
      >
        <div className="w-24 h-24 bg-brand-50 dark:bg-brand-900/20 rounded-full flex items-center justify-center text-brand-500 mx-auto mb-8">
          <Trophy size={48} />
        </div>
        <h2 className="text-3xl font-display font-bold mb-4">Quiz Completed!</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8">
          You scored <span className="text-brand-500 font-bold text-2xl">{score}</span> out of <span className="font-bold">{questions.length}</span>
        </p>
        
        <div className="space-y-4 mb-12 text-left max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
          {questions.map((q, idx) => (
            <div key={idx} className={`p-4 rounded-2xl border ${selectedAnswers[idx] === q.answer ? 'border-green-100 bg-green-50/30 dark:border-green-900/30 dark:bg-green-900/10' : 'border-red-100 bg-red-50/30 dark:border-red-900/30 dark:bg-red-900/10'}`}>
              <p className="font-bold text-sm mb-2">{idx + 1}. {q.question}</p>
              <p className="text-xs opacity-70">
                Your answer: <span className={selectedAnswers[idx] === q.answer ? 'text-green-600' : 'text-red-600'}>{q.options[selectedAnswers[idx]]}</span>
              </p>
              {selectedAnswers[idx] !== q.answer && (
                <p className="text-xs text-green-600 mt-1">Correct answer: {q.options[q.answer]}</p>
              )}
              <p className="text-xs mt-2 italic opacity-60">{q.explanation}</p>
            </div>
          ))}
        </div>

        <button 
          onClick={onExit}
          className="w-full py-4 bg-brand-500 text-white rounded-2xl font-bold hover:bg-brand-600 transition-all shadow-lg shadow-brand-500/20"
        >
          Back to Subject
        </button>
      </motion.div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const progress = ((currentIdx + 1) / questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <button onClick={onExit} className="flex items-center gap-2 text-slate-500 hover:text-brand-500 transition-colors">
          <ArrowLeft size={20} /> Exit Quiz
        </button>
        <div className="text-sm font-bold text-slate-400">
          Question {currentIdx + 1} of {questions.length}
        </div>
      </div>

      <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full mb-12 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-brand-500"
        />
      </div>

      <motion.div
        key={currentIdx}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 border border-slate-200 dark:border-slate-800 shadow-xl"
      >
        <h3 className="text-xl font-bold mb-8 leading-relaxed">{currentQuestion.question}</h3>
        
        <div className="space-y-4 mb-10">
          {currentQuestion.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              className={`w-full p-5 rounded-2xl text-left transition-all border-2 flex items-center justify-between group ${
                selectedAnswers[currentIdx] === idx
                  ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-900/20'
                  : 'border-slate-100 dark:border-slate-800 hover:border-brand-200 dark:hover:border-brand-800'
              }`}
            >
              <span className="font-medium">{option}</span>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                selectedAnswers[currentIdx] === idx
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : 'border-slate-200 dark:border-slate-700 group-hover:border-brand-300'
              }`}>
                {selectedAnswers[currentIdx] === idx && <CheckCircle2 size={14} />}
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={nextQuestion}
          disabled={selectedAnswers[currentIdx] === undefined}
          className="w-full py-4 bg-slate-900 dark:bg-brand-500 text-white rounded-2xl font-bold hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {currentIdx === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
          <ChevronRight size={20} />
        </button>
      </motion.div>
    </div>
  );
};

const Footer = ({ onAboutClick, onHomeClick }: { onAboutClick: () => void, onHomeClick: () => void }) => (
  <footer className="bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 pt-24 pb-12 mt-32">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-20">
        <div className="md:col-span-4">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center text-white shadow-xl shadow-brand-500/20 rotate-3">
              <GraduationCap size={24} />
            </div>
            <div>
              <span className="text-2xl font-display font-bold tracking-tight bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent">
                EngiLearn
              </span>
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 dark:text-slate-500 -mt-1">Premium Education</p>
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-base leading-relaxed mb-8 max-w-sm">
            A structured platform to learn engineering concepts effectively. Master complex topics with ease through our organized curriculum.
          </p>
          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-brand-500 hover:border-brand-500/50 hover:shadow-lg hover:shadow-brand-500/10 transition-all duration-300"><Github size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-brand-500 hover:border-brand-500/50 hover:shadow-lg hover:shadow-brand-500/10 transition-all duration-300"><Twitter size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-brand-500 hover:border-brand-500/50 hover:shadow-lg hover:shadow-brand-500/10 transition-all duration-300"><Linkedin size={20} /></a>
          </div>
        </div>
        
        <div className="md:col-span-2">
          <h4 className="font-display font-bold text-lg mb-8 text-slate-900 dark:text-white">Platform</h4>
          <ul className="space-y-4 text-slate-500 dark:text-slate-400">
            <li><button onClick={onHomeClick} className="hover:text-brand-500 transition-colors flex items-center group"><span className="w-1.5 h-1.5 rounded-full bg-brand-500 mr-0 opacity-0 group-hover:mr-2 group-hover:opacity-100 transition-all duration-300"></span>Browse Subjects</button></li>
            <li><button className="hover:text-brand-500 transition-colors flex items-center group"><span className="w-1.5 h-1.5 rounded-full bg-brand-500 mr-0 opacity-0 group-hover:mr-2 group-hover:opacity-100 transition-all duration-300"></span>AI Study Guide</button></li>
            <li><button className="hover:text-brand-500 transition-colors flex items-center group"><span className="w-1.5 h-1.5 rounded-full bg-brand-500 mr-0 opacity-0 group-hover:mr-2 group-hover:opacity-100 transition-all duration-300"></span>Practice Quizzes</button></li>
            <li><button className="hover:text-brand-500 transition-colors flex items-center group"><span className="w-1.5 h-1.5 rounded-full bg-brand-500 mr-0 opacity-0 group-hover:mr-2 group-hover:opacity-100 transition-all duration-300"></span>Video Lectures</button></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="font-display font-bold text-lg mb-8 text-slate-900 dark:text-white">Company</h4>
          <ul className="space-y-4 text-slate-500 dark:text-slate-400">
            <li><button onClick={onAboutClick} className="hover:text-brand-500 transition-colors flex items-center group"><span className="w-1.5 h-1.5 rounded-full bg-brand-500 mr-0 opacity-0 group-hover:mr-2 group-hover:opacity-100 transition-all duration-300"></span>About Us</button></li>
            <li><button className="hover:text-brand-500 transition-colors flex items-center group"><span className="w-1.5 h-1.5 rounded-full bg-brand-500 mr-0 opacity-0 group-hover:mr-2 group-hover:opacity-100 transition-all duration-300"></span>Careers</button></li>
            <li><button className="hover:text-brand-500 transition-colors flex items-center group"><span className="w-1.5 h-1.5 rounded-full bg-brand-500 mr-0 opacity-0 group-hover:mr-2 group-hover:opacity-100 transition-all duration-300"></span>Privacy Policy</button></li>
            <li><button className="hover:text-brand-500 transition-colors flex items-center group"><span className="w-1.5 h-1.5 rounded-full bg-brand-500 mr-0 opacity-0 group-hover:mr-2 group-hover:opacity-100 transition-all duration-300"></span>Terms of Service</button></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <div className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <h4 className="font-display font-bold text-lg mb-4 text-slate-900 dark:text-white">Stay Updated</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Subscribe to get the latest updates on engineering topics.</p>
            <div className="flex flex-col gap-3">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="w-full px-5 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 rounded-2xl transition-all outline-none text-sm"
              />
              <button className="w-full py-3 bg-brand-500 text-white rounded-2xl text-sm font-bold hover:bg-brand-600 shadow-lg shadow-brand-500/20 transition-all active:scale-95">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="pt-10 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          © 2026 <span className="font-bold text-slate-900 dark:text-white">EngiLearn</span>. Built with passion for engineers.
        </p>
        <div className="flex gap-8 text-sm font-medium text-slate-500 dark:text-slate-400">
          <a href="#" className="hover:text-brand-500 transition-colors">Privacy</a>
          <a href="#" className="hover:text-brand-500 transition-colors">Terms</a>
          <a href="#" className="hover:text-brand-500 transition-colors">Cookies</a>
        </div>
      </div>
    </div>
  </footer>
);

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('engilearn_dark_mode');
    return saved === 'true';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSemester, setActiveSemester] = useState<number | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({});
  const [activeTopic, setActiveTopic] = useState<Topic | null>(null);
  const [suggestedVideos, setSuggestedVideos] = useState<SuggestedVideo[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [learningContent, setLearningContent] = useState<LearningContent | null>(null);
  const [loadingContent, setLoadingContent] = useState(false);
  const [activeTab, setActiveTab] = useState<'lecture' | 'concept' | 'practice'>('lecture');
  const [isSimulating, setIsSimulating] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<MCQ[]>([]);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  // Save dark mode preference
  useEffect(() => {
    localStorage.setItem('engilearn_dark_mode', darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('engilearn_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Save user to localStorage when it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('engilearn_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('engilearn_user');
    }
  }, [user]);

  // Fetch suggested videos and learning content when topic changes
  useEffect(() => {
    if (activeTopic && selectedSubject) {
      fetchSuggestions(activeTopic.topic, selectedSubject.title);
      fetchLearningContent(activeTopic.topic, selectedSubject.title);
      setActiveTab('lecture');
    } else {
      setSuggestedVideos([]);
      setIsPlaying(false);
      setLearningContent(null);
    }
  }, [activeTopic, selectedSubject]);

  const fetchLearningContent = async (topic: string, subject: string) => {
    setLoadingContent(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Create a comprehensive learning module for the engineering topic: "${topic}" in the subject "${subject}". 
        Include:
        1. A simple concept explanation (2-3 paragraphs).
        2. 3-5 key takeaways as short bullet points.
        3. A real-world practical example.
        4. A visual prompt description for an image/animation.
        5. 3 Multiple Choice Questions (MCQs) with 4 options each, the index of the correct answer (0-3), and a brief explanation.
        Return as a JSON object.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              concept: { type: Type.STRING },
              keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
              realWorldExample: { type: Type.STRING },
              visualPrompt: { type: Type.STRING },
              practice: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    answer: { type: Type.NUMBER },
                    explanation: { type: Type.STRING }
                  },
                  required: ["question", "options", "answer", "explanation"]
                }
              }
            },
            required: ["concept", "keyTakeaways", "realWorldExample", "visualPrompt", "practice"]
          }
        }
      });

      const data = JSON.parse(response.text || "null");
      setLearningContent(data);
    } catch (error) {
      console.error("Error fetching learning content:", error);
    } finally {
      setLoadingContent(false);
    }
  };

  const fetchSuggestions = async (topic: string, subject: string) => {
    setLoadingSuggestions(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Find 3 high-quality educational YouTube videos for the engineering topic: "${topic}" in the subject "${subject}". Return a JSON array of objects with "title" and "url".`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING }
              },
              required: ["title", "url"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || "[]");
      const formatted = data.map((v: any) => ({
        ...v,
        thumbnail: `https://img.youtube.com/vi/${extractYoutubeId(v.url)}/mqdefault.jpg`
      }));
      setSuggestedVideos(formatted);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const fetchSubjectQuiz = async (subject: Subject) => {
    setLoadingQuiz(true);
    setIsQuizMode(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Create a comprehensive quiz for the engineering subject: "${subject.title}". 
        The quiz should cover various topics within the subject.
        Return 10 Multiple Choice Questions (MCQs) with 4 options each, the index of the correct answer (0-3), and a brief explanation.
        Return as a JSON array of objects.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                answer: { type: Type.NUMBER },
                explanation: { type: Type.STRING }
              },
              required: ["question", "options", "answer", "explanation"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || "[]");
      setQuizQuestions(data);
    } catch (error) {
      console.error("Error fetching quiz:", error);
    } finally {
      setLoadingQuiz(false);
    }
  };

  const toggleBookmark = (topicName: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    const bookmarks = user.bookmarks || [];
    const newBookmarks = bookmarks.includes(topicName)
      ? bookmarks.filter(b => b !== topicName)
      : [...bookmarks, topicName];
    setUser({ ...user, bookmarks: newBookmarks });
  };

  const toggleComplete = (topicName: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    const completed = user.completedTopics || [];
    const newCompleted = completed.includes(topicName)
      ? completed.filter(c => c !== topicName)
      : [...completed, topicName];
    setUser({ ...user, completedTopics: newCompleted });
  };

  const getSubjectProgress = (subject: Subject) => {
    if (!user || !user.completedTopics) return 0;
    const allTopics = subject.units.flatMap(u => u.topics.map(t => t.topic));
    const completedInSubject = allTopics.filter(t => user.completedTopics?.includes(t));
    return Math.round((completedInSubject.length / allTopics.length) * 100);
  };

  const extractYoutubeId = (url: string) => {
    if (!url) return "";
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : "";
  };

  const getVideoEmbedUrl = (url: string) => {
    if (!url) return null;
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const videoId = extractYoutubeId(url);
      return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    }
    if (url.includes('drive.google.com')) {
      // Convert to preview format: https://drive.google.com/file/d/FILE_ID/preview
      return url.replace(/\/view.*$/, '/preview').replace(/\/edit.*$/, '/preview');
    }
    return url;
  };

  const isDirectVideo = (url: string) => {
    return url && (url.endsWith('.mp4') || url.endsWith('.webm') || url.endsWith('.ogg'));
  };

  // Fetch subjects data dynamically
  useEffect(() => {
    fetch('/src/subjects.json')
      .then(res => res.json())
      .then(data => setSubjects(data))
      .catch(err => console.error('Error loading subjects:', err));
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const filteredSubjects = useMemo(() => {
    return subjects.filter(subject => {
      const meta = getSubjectMeta(subject.id);
      const matchesSearch = subject.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          meta.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          subject.units.some(u => u.topics.some(t => t.topic.toLowerCase().includes(searchQuery.toLowerCase())));
      const matchesSemester = activeSemester === 'all' || subject.semester === activeSemester;
      return matchesSearch && matchesSemester;
    });
  }, [searchQuery, activeSemester, subjects]);

  const toggleUnit = (unitName: string) => {
    setExpandedUnits(prev => ({
      ...prev,
      [unitName]: !prev[unitName]
    }));
  };

  return (
    <div className="min-h-screen font-sans selection:bg-brand-100 selection:text-brand-700">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-b border-slate-200/50 dark:border-slate-800/50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => { setSelectedSubject(null); setActiveTopic(null); setIsAboutOpen(false); }}>
              <div className="w-11 h-11 bg-brand-500 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-brand-500/20 group-hover:scale-110 transition-transform">
                <GraduationCap size={26} />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-display font-bold tracking-tight bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent leading-none">
                  EngiLearn
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Premium Education</span>
              </div>
            </div>

            {!selectedSubject && !isAboutOpen && (
              <div className="hidden md:flex flex-1 max-w-md mx-12">
                <div className="relative w-full group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={18} />
                  <input
                    type="text"
                    placeholder="Search subjects, topics..."
                    className="w-full pl-12 pr-4 py-3 bg-slate-100/50 dark:bg-slate-800/50 border-2 border-transparent focus:bg-white dark:focus:bg-slate-900 focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 rounded-2xl transition-all outline-none text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            )}

              <div className="flex items-center gap-4">
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400"
                  aria-label="Toggle theme"
                >
                  {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                
                {user ? (
                  <div className="relative">
                    <button 
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <div className="w-8 h-8 bg-brand-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        {user.name.charAt(0)}
                      </div>
                      <span className="hidden sm:block text-sm font-medium">Welcome, {user.name.split(' ')[0]}</span>
                      <ChevronDown size={16} className={`transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {isProfileOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl z-50 overflow-hidden"
                        >
                          <div className="p-4 border-bottom border-slate-100 dark:border-slate-800">
                            <p className="font-bold text-sm truncate">{user.name}</p>
                            <p className="text-xs text-slate-500 truncate">{user.email}</p>
                            <div className="mt-2 inline-block px-2 py-0.5 bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded text-[10px] font-bold uppercase tracking-wider">
                              {user.role}
                            </div>
                          </div>
                          <div className="p-2">
                            <button 
                              onClick={() => {
                                setUser(null);
                                setIsProfileOpen(false);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-colors"
                            >
                              <LogOut size={16} /> Logout
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <button 
                    onClick={() => setIsAuthModalOpen(true)}
                    className="hidden sm:block px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-full text-sm font-medium transition-all shadow-lg shadow-brand-500/20 active:scale-95"
                  >
                    Sign In
                  </button>
                )}
              </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AnimatePresence mode="wait">
          {isAboutOpen ? (
            <motion.div
              key="about"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="py-12"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center mb-32">
                <div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <span className="inline-block px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-widest mb-6">
                      About EngiLearn
                    </span>
                    <h1 className="text-5xl md:text-7xl font-display font-bold text-slate-900 dark:text-white leading-[1.1] mb-8">
                      A structured platform to learn <span className="text-brand-500">Engineering</span> effectively.
                    </h1>
                    <p className="text-xl text-slate-600 dark:text-slate-400 leading-relaxed mb-10">
                      EngiLearn is designed to simplify the complex world of engineering. Our platform provides a learning-focused environment with a structured syllabus and interactive tools to help students master core concepts.
                    </p>
                    <div className="space-y-4">
                      {[
                        "Learning-focused environment",
                        "Structured syllabus for every subject",
                        "Interactive practice and quizzes",
                        "Progress tracking and analytics"
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                          <div className="w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400">
                            <CheckCircle size={14} />
                          </div>
                          <span className="font-medium">{item}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>
                <div className="relative">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    className="relative z-10 rounded-[3rem] overflow-hidden shadow-2xl shadow-brand-500/20"
                  >
                    <img 
                      src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=1000" 
                      alt="Engineering" 
                      className="w-full h-[600px] object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
                  </motion.div>
                  <div className="absolute -top-10 -right-10 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl"></div>
                  <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-32">
                {[
                  { icon: Layout, title: "Structured Syllabus", desc: "Follow a clear, organized path through your engineering curriculum." },
                  { icon: PlayCircle, title: "Video Learning", desc: "Access high-quality video content from top engineering professors." },
                  { icon: Trophy, title: "Practice Quizzes", desc: "Test your knowledge with subject-wise interactive quizzes." },
                  { icon: BarChart, title: "Progress Tracking", desc: "Monitor your learning journey and stay on top of your goals." }
                ].map((feature, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + (i * 0.1) }}
                    className="p-10 rounded-[2.5rem] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-brand-500/50 transition-all duration-500 group"
                  >
                    <div className="w-14 h-14 bg-brand-50 dark:bg-brand-500/10 rounded-2xl flex items-center justify-center text-brand-600 dark:text-brand-400 mb-8 group-hover:scale-110 transition-transform duration-500">
                      <feature.icon size={28} />
                    </div>
                    <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-4">{feature.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{feature.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : isQuizMode ? (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {loadingQuiz ? (
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                  <div className="w-16 h-16 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-6" />
                  <h2 className="text-2xl font-bold mb-2">Generating Your Quiz...</h2>
                  <p className="text-slate-500">Our AI is crafting 10 high-quality questions for you.</p>
                </div>
              ) : (
                <QuizSystem 
                  questions={quizQuestions} 
                  onComplete={(score) => console.log('Quiz completed with score:', score)}
                  onExit={() => setIsQuizMode(false)}
                />
              )}
            </motion.div>
          ) : !selectedSubject ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Hero Section */}
              <div className="relative py-20 mb-16 overflow-hidden rounded-[3rem]">
                <div className="absolute inset-0 premium-gradient" />
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center px-8 md:px-16">
                  <div className="text-left">
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-full text-sm font-bold mb-6 border border-brand-200 dark:border-brand-800"
                    >
                      <Sparkles size={16} />
                      <span>AI-Powered Engineering Platform</span>
                    </motion.div>
                    <h1 className="text-6xl md:text-8xl font-display font-bold text-slate-900 dark:text-white mb-8 tracking-tight leading-[1.1]">
                      EngiLearn
                    </h1>
                    <p className="text-xl text-slate-600 dark:text-slate-400 mb-10 leading-relaxed max-w-xl">
                      A structured platform to learn engineering concepts effectively. High-quality lectures, AI study guides, and interactive quizzes tailored for your curriculum.
                    </p>
                    <div className="flex flex-wrap gap-4">
                      <button 
                        onClick={() => setIsAuthModalOpen(true)}
                        className="px-8 py-4 bg-brand-500 text-white rounded-2xl font-bold hover:bg-brand-600 transition-all shadow-xl shadow-brand-500/25 active:scale-95 flex items-center gap-2"
                      >
                        Get Started <ChevronRightCircle size={20} />
                      </button>
                      <button 
                        onClick={() => setIsAboutOpen(true)}
                        className="px-8 py-4 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all border border-slate-200 dark:border-slate-700 active:scale-95"
                      >
                        Learn More
                      </button>
                    </div>
                  </div>
                  
                  <div className="hidden lg:block relative">
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="relative z-10 bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex gap-2">
                          <div className="w-3 h-3 rounded-full bg-red-400" />
                          <div className="w-3 h-3 rounded-full bg-yellow-400" />
                          <div className="w-3 h-3 rounded-full bg-green-400" />
                        </div>
                        <div className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] font-bold text-slate-500">engilearn.io/dashboard</div>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded-lg w-3/4 animate-pulse" />
                        <div className="grid grid-cols-3 gap-4">
                          <div className="h-24 bg-brand-50 dark:bg-brand-900/20 rounded-2xl border border-brand-100 dark:border-brand-800/50" />
                          <div className="h-24 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-800/50" />
                          <div className="h-24 bg-purple-50 dark:bg-purple-900/20 rounded-2xl border border-purple-100 dark:border-purple-800/50" />
                        </div>
                        <div className="h-32 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800" />
                        <div className="flex justify-between">
                          <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/4" />
                          <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/4" />
                        </div>
                      </div>
                    </motion.div>
                    
                    {/* Decorative Elements */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-brand-500/10 rounded-full blur-3xl" />
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-accent-500/10 rounded-full blur-3xl" />
                    <motion.div 
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 4, repeat: Infinity }}
                      className="absolute top-1/4 -right-6 z-20 bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700"
                    >
                      <Trophy className="text-yellow-500" size={24} />
                    </motion.div>
                    <motion.div 
                      animate={{ y: [0, 10, 0] }}
                      transition={{ duration: 5, repeat: Infinity }}
                      className="absolute bottom-1/4 -left-6 z-20 bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700"
                    >
                      <Zap className="text-brand-500" size={24} />
                    </motion.div>
                  </div>
                </div>
              </div>

              {/* Features Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-24">
                {[
                  { icon: Layout, title: "Structured Syllabus", desc: "Follow a clear, organized path through your engineering curriculum.", color: "bg-blue-500" },
                  { icon: PlayCircle, title: "Video Learning", desc: "Access high-quality video content from top engineering professors.", color: "bg-brand-500" },
                  { icon: Trophy, title: "Practice Quizzes", desc: "Test your knowledge with subject-wise interactive quizzes.", color: "bg-emerald-500" },
                  { icon: BarChart, title: "Progress Tracking", desc: "Monitor your learning journey and stay on top of your goals.", color: "bg-purple-500" }
                ].map((feature, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + (i * 0.1) }}
                    className="p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:shadow-2xl hover:shadow-brand-500/10 transition-all duration-500 group"
                  >
                    <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-${feature.color.split('-')[1]}-500/20 group-hover:scale-110 transition-transform duration-500`}>
                      <feature.icon size={28} />
                    </div>
                    <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-3">{feature.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
                  </motion.div>
                ))}
              </div>

              {/* Filters & Controls */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  {(['all', 1, 2] as const).map((sem) => (
                    <button
                      key={sem}
                      onClick={() => setActiveSemester(sem)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeSemester === sem
                          ? 'bg-white dark:bg-slate-700 shadow-sm text-brand-600 dark:text-brand-400'
                          : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                    >
                      {sem === 'all' ? 'All Subjects' : `Semester ${sem}`}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-all ${
                        viewMode === 'grid'
                          ? 'bg-white dark:bg-slate-700 shadow-sm text-brand-600 dark:text-brand-400'
                          : 'text-slate-500'
                      }`}
                    >
                      <LayoutGrid size={18} />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-all ${
                        viewMode === 'list'
                          ? 'bg-white dark:bg-slate-700 shadow-sm text-brand-600 dark:text-brand-400'
                          : 'text-slate-500'
                      }`}
                    >
                      <List size={18} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Subjects Grid/List */}
              <motion.div 
                layout
                className={viewMode === 'grid' 
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" 
                  : "flex flex-col gap-4"
                }
              >
                <AnimatePresence mode="popLayout">
                  {filteredSubjects.map((subject) => {
                    const meta = getSubjectMeta(subject.id);
                    return (
                      <motion.div
                        key={subject.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2 }}
                        className={`group relative cursor-pointer ${
                          viewMode === 'grid' 
                            ? "bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 card-hover" 
                            : "bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-6 card-hover"
                        }`}
                        onClick={() => setSelectedSubject(subject)}
                      >
                        <div className={`${meta.color} ${viewMode === 'grid' ? 'w-14 h-14 mb-8' : 'w-10 h-10'} rounded-[1.25rem] flex items-center justify-center text-white shadow-xl shadow-current/20 group-hover:scale-110 transition-transform`}>
                          {meta.icon}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                              Semester {subject.semester}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></span>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-brand-500 bg-brand-50 dark:bg-brand-900/30 px-2 py-0.5 rounded-md">
                              Core
                            </span>
                          </div>
                          <h3 className="text-xl font-bold mb-3 group-hover:text-brand-500 transition-colors leading-tight">
                            {subject.title}
                          </h3>
                          {viewMode === 'grid' && (
                            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 line-clamp-2 leading-relaxed">
                              {meta.description}
                            </p>
                          )}
                          
                          {user && (
                            <div className="mb-6">
                              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                                <span className="flex items-center gap-1"><Zap size={10} className="text-brand-500" /> Progress</span>
                                <span>{getSubjectProgress(subject)}%</span>
                              </div>
                              <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${getSubjectProgress(subject)}%` }}
                                  transition={{ duration: 1, ease: "easeOut" }}
                                  className="h-full bg-gradient-to-r from-brand-500 to-brand-400"
                                />
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap gap-2">
                            {subject.units[0]?.topics.slice(0, 3).map(topicObj => (
                              <span key={topicObj.topic} className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-[10px] font-bold rounded-lg border border-slate-100 dark:border-slate-800">
                                {topicObj.topic}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className={`${viewMode === 'grid' ? 'mt-8 pt-6 border-t border-slate-100 dark:border-slate-800' : ''} flex items-center justify-between gap-4`}>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSubject(subject);
                            }}
                            className="text-sm font-bold text-brand-500 flex items-center gap-1 hover:gap-2 transition-all group/btn"
                          >
                            Start Learning <ChevronRightCircle size={18} className="transition-transform group-hover/btn:translate-x-1" />
                          </button>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              fetchSubjectQuiz(subject);
                            }}
                            className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-brand-500 hover:text-white text-slate-600 dark:text-slate-400 text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-sm hover:shadow-brand-500/20"
                          >
                            <Trophy size={14} /> Quiz
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar Curriculum */}
                <div className="w-full lg:w-1/3 space-y-6">
                  <button 
                    onClick={() => { setSelectedSubject(null); setActiveTopic(null); }}
                    className="flex items-center gap-2 text-slate-500 hover:text-brand-500 transition-colors mb-6 group"
                  >
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Subjects
                  </button>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 mb-6">
                    <div className="flex items-center gap-4 mb-6">
                      <div className={`${getSubjectMeta(selectedSubject.id).color} w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0`}>
                        {getSubjectMeta(selectedSubject.id).icon}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold leading-tight">{selectedSubject.title}</h2>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Semester {selectedSubject.semester}</p>
                      </div>
                    </div>

                    <div className="relative mb-6">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input
                        type="text"
                        placeholder="Search topics..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-brand-500/20 rounded-xl transition-all outline-none text-xs"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <div className="space-y-3">
                      {selectedSubject.units.map((unit, uIdx) => {
                        const filteredTopics = unit.topics.filter(t => 
                          t.topic.toLowerCase().includes(searchQuery.toLowerCase())
                        );
                        
                        if (searchQuery && filteredTopics.length === 0 && !unit.name.toLowerCase().includes(searchQuery.toLowerCase())) {
                          return null;
                        }

                        return (
                          <div key={unit.name} className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
                            <button 
                              onClick={() => toggleUnit(unit.name)}
                              className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                            >
                              <span className="font-bold text-sm">Unit {uIdx + 1}: {unit.name.split(': ')[1] || unit.name}</span>
                              {(expandedUnits[unit.name] || searchQuery) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            </button>
                            
                            <AnimatePresence>
                              {(expandedUnits[unit.name] || searchQuery) && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="overflow-hidden"
                                >
                                  <div className="p-2 space-y-1 bg-slate-50/50 dark:bg-slate-800/20">
                                    {(searchQuery ? filteredTopics : unit.topics).map((topicObj) => (
                                      <button
                                        key={topicObj.topic}
                                        onClick={() => setActiveTopic(topicObj)}
                                        className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-all flex items-center justify-between group ${
                                          activeTopic?.topic === topicObj.topic 
                                            ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' 
                                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                                        }`}
                                      >
                                        <div className="flex items-center gap-3">
                                          <div className={`w-1.5 h-1.5 rounded-full ${activeTopic?.topic === topicObj.topic ? 'bg-white' : 'bg-slate-300 dark:bg-slate-600'}`} />
                                          <span className="line-clamp-1">{topicObj.topic}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                          {user?.completedTopics?.includes(topicObj.topic) && (
                                            <CheckCircle2 size={12} className={activeTopic?.topic === topicObj.topic ? 'text-white' : 'text-green-500'} />
                                          )}
                                          {user?.bookmarks?.includes(topicObj.topic) && (
                                            <Heart size={12} className={activeTopic?.topic === topicObj.topic ? 'text-white fill-white' : 'text-rose-500 fill-rose-500'} />
                                          )}
                                        </div>
                                      </button>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Content Area */}
                <div className="flex-1">
                  <AnimatePresence mode="wait">
                    {activeTopic ? (
                      <motion.div
                        key={activeTopic.topic}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 md:p-12 shadow-2xl shadow-slate-200/50 dark:shadow-none min-h-[600px]"
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-12">
                          <div>
                            <div className="flex items-center gap-2 text-brand-500 bg-brand-50 dark:bg-brand-900/20 w-fit px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-6">
                              <BookOpen size={14} /> Learning Module
                            </div>
                            <h2 className="text-4xl md:text-5xl font-display font-bold tracking-tight">{activeTopic.topic}</h2>
                          </div>
                          <div className="flex flex-wrap items-center gap-4">
                            <button 
                              onClick={() => toggleBookmark(activeTopic.topic)}
                              className={`px-6 py-3.5 rounded-2xl border transition-all flex items-center gap-2 text-sm font-bold shadow-sm active:scale-95 ${
                                user?.bookmarks?.includes(activeTopic.topic)
                                  ? 'bg-rose-50 border-rose-100 text-rose-500 dark:bg-rose-900/10 dark:border-rose-900/30'
                                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-rose-200 hover:text-rose-500'
                              }`}
                            >
                              <Heart size={20} className={user?.bookmarks?.includes(activeTopic.topic) ? 'fill-rose-500' : ''} />
                              {user?.bookmarks?.includes(activeTopic.topic) ? 'Bookmarked' : 'Bookmark'}
                            </button>
                            <button 
                              onClick={() => toggleComplete(activeTopic.topic)}
                              className={`px-6 py-3.5 rounded-2xl border transition-all flex items-center gap-2 text-sm font-bold shadow-lg active:scale-95 ${
                                user?.completedTopics?.includes(activeTopic.topic)
                                  ? 'bg-green-50 border-green-100 text-green-600 dark:bg-green-900/10 dark:border-green-900/30'
                                  : 'bg-brand-500 border-brand-500 text-white hover:bg-brand-600 shadow-brand-500/25'
                              }`}
                            >
                              <CheckCircle2 size={20} />
                              {user?.completedTopics?.includes(activeTopic.topic) ? 'Completed' : 'Mark as Done'}
                            </button>
                          </div>
                        </div>
                        
                        {/* Tabs */}
                        <div className="flex p-1.5 bg-slate-100/50 dark:bg-slate-800/50 rounded-[1.5rem] mb-12 w-fit border border-slate-200/50 dark:border-slate-700/50">
                          <button
                            onClick={() => setActiveTab('lecture')}
                            className={`px-8 py-3 text-sm font-bold rounded-xl transition-all flex items-center gap-2 ${activeTab === 'lecture' ? 'bg-white dark:bg-slate-700 shadow-md text-brand-600 dark:text-brand-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                          >
                            <PlayCircle size={18} /> Lecture
                          </button>
                          <button
                            onClick={() => setActiveTab('concept')}
                            className={`px-8 py-3 text-sm font-bold rounded-xl transition-all flex items-center gap-2 ${activeTab === 'concept' ? 'bg-white dark:bg-slate-700 shadow-md text-brand-600 dark:text-brand-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                          >
                            <Brain size={18} /> Concept
                          </button>
                          <button
                            onClick={() => setActiveTab('practice')}
                            className={`px-8 py-3 text-sm font-bold rounded-xl transition-all flex items-center gap-2 ${activeTab === 'practice' ? 'bg-white dark:bg-slate-700 shadow-md text-brand-600 dark:text-brand-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                          >
                            <Trophy size={18} /> Practice
                          </button>
                        </div>

                        <div className="prose dark:prose-invert max-w-none">
                          <AnimatePresence mode="wait">
                            {activeTab === 'lecture' && (
                              <motion.div
                                key="lecture"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                              >
                                <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-3xl mb-8 flex items-center justify-center group relative overflow-hidden shadow-2xl">
                                  {isPlaying && activeTopic.video ? (
                                    isDirectVideo(activeTopic.video) ? (
                                      <video controls autoPlay className="w-full h-full rounded-3xl">
                                        <source src={activeTopic.video} type="video/mp4" />
                                        Your browser does not support the video tag.
                                      </video>
                                    ) : (
                                      <iframe 
                                        width="100%" 
                                        height="100%" 
                                        src={getVideoEmbedUrl(activeTopic.video) || ""} 
                                        frameBorder="0" 
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                        allowFullScreen
                                        className="rounded-3xl"
                                      />
                                    )
                                  ) : (
                                    <>
                                      <img 
                                        src={`https://picsum.photos/seed/${activeTopic.topic}/1200/675`} 
                                        alt={activeTopic.topic}
                                        className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700"
                                        referrerPolicy="no-referrer"
                                      />
                                      <div className="relative z-10 flex flex-col items-center gap-4">
                                        {activeTopic.video ? (
                                          <button 
                                            onClick={() => setIsPlaying(true)}
                                            className="flex flex-col items-center gap-4 group/btn"
                                          >
                                            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-brand-500 shadow-xl group-hover/btn:scale-110 transition-transform">
                                              <PlayCircle size={40} />
                                            </div>
                                            <span className="font-bold text-slate-900 dark:text-white bg-white/20 backdrop-blur-md px-6 py-3 rounded-full border border-white/30 hover:bg-white/30 transition-colors">
                                              Watch Lecture
                                            </span>
                                          </button>
                                        ) : (
                                          <span className="font-bold text-slate-500 dark:text-slate-400 bg-white/10 backdrop-blur-md px-6 py-3 rounded-full border border-white/10">
                                            No video available yet
                                          </span>
                                        )}
                                      </div>
                                    </>
                                  )}
                                </div>

                                {/* Auto-suggested Videos */}
                                <div className="mb-12">
                                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <PlayCircle size={20} className="text-brand-500" />
                                    Suggested Learning Videos
                                  </h3>
                                  
                                  {loadingSuggestions ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                      {[1, 2, 3].map(i => (
                                        <div key={i} className="animate-pulse bg-slate-100 dark:bg-slate-800 rounded-2xl h-40" />
                                      ))}
                                    </div>
                                  ) : suggestedVideos.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                      {suggestedVideos.map((video, idx) => (
                                        <motion.div 
                                          key={idx}
                                          whileHover={{ y: -4 }}
                                          className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50 overflow-hidden group cursor-pointer"
                                          onClick={() => {
                                            setActiveTopic({ ...activeTopic, video: video.url });
                                            setIsPlaying(true);
                                          }}
                                        >
                                          <div className="aspect-video relative overflow-hidden">
                                            <img 
                                              src={video.thumbnail} 
                                              alt={video.title}
                                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                              referrerPolicy="no-referrer"
                                            />
                                            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                                              <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center text-brand-500 opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100 transition-all">
                                                <PlayCircle size={24} />
                                              </div>
                                            </div>
                                          </div>
                                          <div className="p-3">
                                            <h4 className="text-xs font-bold line-clamp-2 group-hover:text-brand-500 transition-colors">
                                              {video.title}
                                            </h4>
                                          </div>
                                        </motion.div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-sm text-slate-500 italic">No suggestions found for this topic.</p>
                                  )}
                                </div>
                              </motion.div>
                            )}

                            {activeTab === 'concept' && (
                              <motion.div
                                key="concept"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="space-y-8"
                              >
                                {loadingContent ? (
                                  <div className="space-y-4">
                                    <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded-xl w-1/3 animate-pulse" />
                                    <div className="h-32 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
                                    <div className="h-32 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
                                  </div>
                                ) : learningContent ? (
                                  <>
                                    <div className="p-8 bg-brand-50 dark:bg-brand-900/10 rounded-[2.5rem] border border-brand-100 dark:border-brand-800/50">
                                      <h3 className="text-2xl font-bold mb-4 flex items-center gap-3 text-brand-600 dark:text-brand-400">
                                        <Brain /> The Concept
                                      </h3>
                                      <div className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap mb-6">
                                        {learningContent.concept}
                                      </div>
                                      
                                      {learningContent.keyTakeaways && (
                                        <div className="bg-white dark:bg-slate-800/50 rounded-2xl p-6 border border-brand-100 dark:border-brand-800/30">
                                          <h4 className="text-sm font-bold text-brand-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <Zap size={16} /> Key Takeaways
                                          </h4>
                                          <ul className="space-y-3">
                                            {learningContent.keyTakeaways.map((point, idx) => (
                                              <li key={idx} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400">
                                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-400 flex-shrink-0" />
                                                {point}
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                      <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2.5rem] border border-slate-100 dark:border-slate-700/50">
                                        <h3 className="text-xl font-bold mb-4 flex items-center gap-3 text-slate-700 dark:text-slate-200">
                                          <Globe /> Real-World Example
                                        </h3>
                                        <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                                          {learningContent.realWorldExample}
                                        </p>
                                      </div>
                                      <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white overflow-hidden relative group">
                                        <img 
                                          src={`https://picsum.photos/seed/${learningContent.visualPrompt.substring(0, 10)}/600/400`} 
                                          alt="Visual concept"
                                          className={`absolute inset-0 w-full h-full object-cover opacity-20 transition-all duration-1000 ${isSimulating ? 'scale-125 blur-sm' : 'group-hover:scale-110'}`}
                                          referrerPolicy="no-referrer"
                                        />
                                        
                                        {isSimulating && (
                                          <div className="absolute inset-0 flex items-center justify-center z-20">
                                            <motion.div 
                                              animate={{ 
                                                scale: [1, 1.2, 1],
                                                rotate: [0, 90, 180, 270, 360],
                                                opacity: [0.5, 1, 0.5]
                                              }}
                                              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                              className="w-32 h-32 border-4 border-brand-400 border-t-transparent rounded-full"
                                            />
                                            <div className="absolute text-brand-400 font-bold animate-pulse">
                                              SIMULATING...
                                            </div>
                                          </div>
                                        )}

                                        <div className="relative z-10 h-full flex flex-col">
                                          <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
                                            <Image size={24} /> Visual Guide
                                          </h3>
                                          <p className="text-slate-400 text-sm leading-relaxed mb-6 flex-grow">
                                            {learningContent.visualPrompt}
                                          </p>
                                          
                                          <button 
                                            onClick={() => {
                                              setIsSimulating(true);
                                              setTimeout(() => setIsSimulating(false), 5000);
                                            }}
                                            disabled={isSimulating}
                                            className="mt-auto w-full py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all disabled:opacity-50"
                                          >
                                            {isSimulating ? (
                                              <>Processing Simulation...</>
                                            ) : (
                                              <>
                                                <Sparkles size={16} className="text-brand-400" />
                                                Simulate Animation
                                              </>
                                            )}
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </>
                                ) : (
                                  <div className="text-center py-12">
                                    <p className="text-slate-500">Failed to load learning content. Please try again.</p>
                                  </div>
                                )}
                              </motion.div>
                            )}

                            {activeTab === 'practice' && (
                              <motion.div
                                key="practice"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                              >
                                {loadingContent ? (
                                  <div className="space-y-6">
                                    {[1, 2].map(i => (
                                      <div key={i} className="h-64 bg-slate-100 dark:bg-slate-800 rounded-[2.5rem] animate-pulse" />
                                    ))}
                                  </div>
                                ) : learningContent ? (
                                  <PracticeSection practice={learningContent.practice} />
                                ) : (
                                  <div className="text-center py-12">
                                    <p className="text-slate-500">Practice questions are not available for this topic yet.</p>
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                          <div className="space-y-6">
                            <h3 className="text-xl font-bold">Introduction to {activeTopic.topic}</h3>
                            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                              {activeTopic.topic} is a fundamental concept in {selectedSubject.title}. It plays a crucial role in understanding how complex systems are designed and optimized. In this module, we will explore the theoretical background, practical implementations, and common challenges associated with {activeTopic.topic}.
                            </p>
                            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                              Whether you are preparing for exams or building a project, mastering {activeTopic.topic} will provide you with the analytical tools needed to solve intricate engineering problems. We'll start by defining the basic terminology and then move on to more advanced use cases.
                            </p>
                          </div>
                        </motion.div>
                      ) : (
                      <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 flex flex-col items-center justify-center text-center min-h-[600px]"
                      >
                        <div className="w-24 h-24 bg-brand-50 dark:bg-brand-900/20 rounded-full flex items-center justify-center text-brand-500 mb-6">
                          <BookOpen size={48} />
                        </div>
                        <h2 className="text-2xl font-display font-bold mb-4">Select a Topic to Start Learning</h2>
                        <p className="text-slate-500 dark:text-slate-400 max-w-sm">
                          Choose a unit from the sidebar and select a topic to view video lectures, notes, and interactive content.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showScrollTop && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              onClick={scrollToTop}
              className="fixed bottom-8 right-8 z-50 w-14 h-14 bg-brand-500 text-white rounded-2xl flex items-center justify-center shadow-2xl shadow-brand-500/30 hover:bg-brand-600 transition-all active:scale-95 group"
            >
              <ChevronUp size={28} className="group-hover:-translate-y-1 transition-transform" />
            </motion.button>
          )}
        </AnimatePresence>

        <AuthModal 
          isOpen={isAuthModalOpen} 
          onClose={() => setIsAuthModalOpen(false)} 
          onAuthSuccess={(u) => setUser(u)} 
        />
      </main>
      <Footer 
        onAboutClick={() => { setIsAboutOpen(true); setSelectedSubject(null); setActiveTopic(null); window.scrollTo(0,0); }} 
        onHomeClick={() => { setIsAboutOpen(false); setSelectedSubject(null); setActiveTopic(null); window.scrollTo(0,0); }} 
      />
    </div>
  );
}
