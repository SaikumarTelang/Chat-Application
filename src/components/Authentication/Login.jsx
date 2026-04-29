import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      alert("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const config = { headers: { "Content-type": "application/json" } };
      
      const { data } = await axios.post(
        "http://localhost:5000/api/user/login", 
        { username, password }, 
        config
      );
      
      localStorage.setItem("userInfo", JSON.stringify(data));
      setLoading(false);
      navigate("/chats");
    } catch (error) {
      console.error("Login Error:", error);
      // This will now show the REAL error from the backend!
      alert(error.response?.data?.message || "An error occurred with the server");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col">
        <label className="text-sm font-semibold text-gray-600 mb-1">Username</label>
        <input 
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none transition"
          placeholder="Enter username"
          onChange={(e) => setUsername(e.target.value)} 
        />
      </div>
      <div className="flex flex-col">
        <label className="text-sm font-semibold text-gray-600 mb-1">Password</label>
        <input 
          type="password"
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none transition"
          placeholder="Enter password"
          onChange={(e) => setPassword(e.target.value)} 
        />
      </div>
      <button 
        type="submit"
        disabled={loading}
        className={`w-full bg-teal-600 text-white py-3 rounded-lg font-bold transition ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-teal-700'}`}
      >
        {loading ? "Logging in..." : "Login"}
      </button>
    </form>
  );
};

export default Login;