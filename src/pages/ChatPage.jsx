import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ChatPage = () => {
  const [user, setUser] = useState(null);
  
  const [search, setSearch] = useState("");
  const [searchResult, setSearchResult] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);

  const [selectedChat, setSelectedChat] = useState();
  const [chats, setChats] = useState([]);
  
  const navigate = useNavigate();

  useEffect(() => {
    const userInfo = JSON.parse(localStorage.getItem("userInfo"));
    if (!userInfo) navigate("/");
    else setUser(userInfo);
  }, [navigate]);

  // NEW: Fetch all your chats the moment the user state is ready!
  useEffect(() => {
    if (user) {
      fetchChats();
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("userInfo");
    navigate("/");
  };

  const handleSearch = async (query) => {
    setSearch(query);
    if (!query) return setSearchResult([]);

    try {
      setLoadingSearch(true);
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`http://localhost:5000/api/user?search=${query}`, config);
      setLoadingSearch(false);
      setSearchResult(data);
    } catch (error) {
      console.error(error);
      alert("Failed to Load Search Results");
      setLoadingSearch(false);
    }
  };

  const accessChat = async (userId) => {
    try {
      const config = {
        headers: {
          "Content-type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.post(`http://localhost:5000/api/chat`, { userId }, config);

      if (!chats.find((c) => c._id === data._id)) {
        setChats([data, ...chats]);
      }

      setSelectedChat(data);
      setSearch(""); // Clear the search bar when you click a user
    } catch (error) {
      console.error(error);
      alert("Failed to load the chat");
    }
  };

  // NEW: Function to grab your chat history from the backend
  const fetchChats = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };
      const { data } = await axios.get("http://localhost:5000/api/chat", config);
      setChats(data);
    } catch (error) {
      console.error(error);
      alert("Failed to load your chats");
    }
  };

  const getSenderName = (loggedUser, users) => {
    return users[0]._id === loggedUser._id ? users[1].username : users[0].username;
  };

  const getSenderPic = (loggedUser, users) => {
    return users[0]._id === loggedUser._id ? users[1].profilePic : users[0].profilePic;
  };

  if (!user) return null; 

  return (
    <div className="flex h-screen bg-gray-100 font-sans overflow-hidden">
      
      {/* ================= LEFT SIDEBAR (CHATS) ================= */}
      <div className="w-full md:w-1/3 bg-white border-r border-gray-300 flex flex-col">
        <div className="h-16 bg-gray-100 flex items-center justify-between px-4 border-b border-gray-300">
          <div className="flex items-center space-x-3">
            <img 
              src={user.profilePic || "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg"} 
              alt="profile" 
              className="h-10 w-10 rounded-full object-cover border border-gray-300"
            />
            <span className="font-semibold text-gray-700">{user.username}</span>
          </div>
          <button onClick={handleLogout} className="text-sm font-semibold text-red-500 hover:text-red-700">
            Logout
          </button>
        </div>

        <div className="p-3 border-b border-gray-200">
          <input 
            type="text" 
            placeholder="Search users to start a new chat..." 
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full bg-gray-100 p-2 rounded-lg outline-none text-sm focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex-1 overflow-y-auto bg-white">
          {/* If actively searching, show search results */}
          {search ? (
            loadingSearch ? (
              <div className="text-center p-4 text-teal-600 font-semibold">Searching...</div>
            ) : searchResult.length > 0 ? (
              searchResult.map((searchedUser) => (
                <div 
                  key={searchedUser._id} 
                  onClick={() => accessChat(searchedUser._id)}
                  className="flex items-center px-4 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100"
                >
                  <img src={searchedUser.profilePic || "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg"} alt="user" className="h-12 w-12 rounded-full object-cover mr-4" />
                  <h3 className="font-semibold text-gray-800">{searchedUser.username}</h3>
                </div>
              ))
            ) : (
              <div className="text-center p-4 text-gray-500 text-sm">No users found</div>
            )
          ) : (
            /* NEW: If NOT searching, show the user's Chat History! */
            chats.length > 0 ? (
              chats.map((chat) => (
                <div 
                  key={chat._id} 
                  onClick={() => setSelectedChat(chat)}
                  className={`flex items-center px-4 py-3 cursor-pointer border-b border-gray-100 transition ${selectedChat?._id === chat._id ? "bg-gray-200" : "hover:bg-gray-100"}`}
                >
                  <img 
                    src={getSenderPic(user, chat.users) || "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg"} 
                    alt="user" 
                    className="h-12 w-12 rounded-full object-cover mr-4" 
                  />
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {!chat.isGroupChat ? getSenderName(user, chat.users) : chat.chatName}
                    </h3>
                    {/* Placeholder for the latest message preview */}
                    {chat.latestMessage && (
                      <p className="text-xs text-gray-500 truncate mt-1">
                        <b>{chat.latestMessage.sender.username} : </b>
                        {chat.latestMessage.content.length > 50
                          ? chat.latestMessage.content.substring(0, 51) + "..."
                          : chat.latestMessage.content}
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center p-6 text-gray-400 text-sm flex items-center justify-center h-full">
                No chats yet. Search for a user above to start chatting!
              </div>
            )
          )}
        </div>
      </div>

      {/* ================= RIGHT MAIN AREA (CHAT BOX) ================= */}
      <div className="hidden md:flex flex-1 flex-col bg-[#efeae2]">
        {selectedChat ? (
          <>
            <div className="h-16 bg-gray-100 flex items-center px-6 border-b border-gray-300">
              <h2 className="text-lg font-bold text-gray-800">
                {!selectedChat.isGroupChat ? getSenderName(user, selectedChat.users) : selectedChat.chatName}
              </h2>
            </div>
            
            <div className="flex-1 flex items-center justify-center">
               <p className="text-gray-500 bg-white px-4 py-2 rounded-lg shadow-sm">
                 You are now in a chat room. Messaging logic coming soon!
               </p>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center flex-col">
            <h1 className="text-4xl font-light text-gray-500 mb-4">Chit-Chat Web</h1>
            <p className="text-gray-500 bg-white px-4 py-1 rounded-full text-sm shadow-sm">
              Select a chat or search for a user to start messaging
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;