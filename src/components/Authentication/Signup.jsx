import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Signup = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [profilePic, setProfilePic] = useState();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Cloudinary Image Upload Logic
  const postDetails = (pics) => {
    setLoading(true);
    if (pics === undefined) {
      alert("Please select an image!");
      setLoading(false);
      return;
    }

    if (pics.type === "image/jpeg" || pics.type === "image/png") {
      const data = new FormData();
      data.append("file", pics);
      data.append("upload_preset", "chat-app"); // Ensure this preset is set to 'Unsigned' in Cloudinary
      data.append("cloud_name", "dxlna59oj"); // Your actual Cloudinary Name

      fetch("https://api.cloudinary.com/v1_1/dxlna59oj/image/upload", {
        method: "post",
        body: data,
      })
        .then((res) => res.json())
        .then((data) => {
          setProfilePic(data.url.toString());
          console.log("Image successfully uploaded to Cloudinary:", data.url.toString());
          setLoading(false);
        })
        .catch((err) => {
          console.log("Cloudinary Upload Error:", err);
          setLoading(false);
        });
    } else {
      alert("Please select a valid Image (PNG/JPG)!");
      setLoading(false);
    }
  };

  // Backend Registration Logic
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevents the page from refreshing
    if (loading) return;
    
    if (!username || !password) {
      alert("Please fill in your username and password");
      return;
    }

    try {
      const config = { headers: { "Content-type": "application/json" } };
      
      const { data } = await axios.post(
        "http://localhost:5000/api/user", 
        { username, password, profilePic }, 
        config
      );
      
      localStorage.setItem("userInfo", JSON.stringify(data));
      alert("Registration Successful!");
      navigate("/chats");
    } catch (error) {
      console.error("Backend Error:", error);
      alert(error.response?.data?.message || "An error occurred with the server");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input 
        type="text" 
        placeholder="Username" 
        className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-teal-500 outline-none"
        onChange={(e) => setUsername(e.target.value)} 
      />
      <input 
        type="password" 
        placeholder="Password" 
        className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-teal-500 outline-none"
        onChange={(e) => setPassword(e.target.value)} 
      />
      
      <div className="flex flex-col">
        <label className="text-sm font-semibold text-gray-600 mb-1">Upload Profile Picture (Optional)</label>
        <input 
          type="file" 
          accept="image/*"
          className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer"
          onChange={(e) => postDetails(e.target.files[0])} 
        />
      </div>

      <button 
        type="submit"
        disabled={loading}
        className={`w-full py-3 rounded-lg font-bold text-white transition ${loading ? 'bg-slate-400 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-700'}`}
      >
        {loading ? "Processing..." : "Register"}
      </button>
    </form>
  );
};

export default Signup;