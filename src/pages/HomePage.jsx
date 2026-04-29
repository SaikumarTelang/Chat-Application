import React, { useState } from 'react';
import Login from '../components/Authentication/Login';
import Signup from '../components/Authentication/Signup';

const HomePage = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-lg shadow-md border-t-8 border-teal-600">
        <h1 className="text-3xl font-bold text-center text-slate-800 mb-6">Chit-Chat</h1>
        
        <div className="flex mb-6 bg-slate-100 rounded-lg p-1">
          <button 
            onClick={() => setIsLogin(true)}
            className={`w-1/2 py-2 rounded-md transition ${isLogin ? 'bg-white shadow-sm text-teal-600 font-bold' : 'text-slate-500'}`}
          >
            Login
          </button>
          <button 
            onClick={() => setIsLogin(false)}
            className={`w-1/2 py-2 rounded-md transition ${!isLogin ? 'bg-white shadow-sm text-teal-600 font-bold' : 'text-slate-500'}`}
          >
            Sign Up
          </button>
        </div>

        {isLogin ? <Login /> : <Signup />}
      </div>
    </div>
  );
};

export default HomePage;