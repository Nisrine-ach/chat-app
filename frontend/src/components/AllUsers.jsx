import React from "react"
import axios from "axios"
import { FaPlus } from "react-icons/fa"
import PropTypes from "prop-types"
import profile from "../img/contact.png"

const AllUsers = ({
  setIsLoadingMessage,
  setShowChat,
  allUsers,
  setUserSelected,
  currentUser,
  setChat,
  setMessages,
  userSearch,
  textSearch,
  showAllUsers
}) => {
  const selectUser = async (user) => {
    setShowChat(true)
    setUserSelected(user)
    setIsLoadingMessage(true)
    
    try {
      const response = await axios.post(`http://localhost:3001/chat/${currentUser}/${user._id}`)
      setMessages(response.data.messages)
      setChat(response.data.chatId)
      setIsLoadingMessage(false)
    } catch (err) {
      console.log("error to get chat", err)
      setIsLoadingMessage(false)
    }
  }

  const handleNewChatClick = async (userId, e) => {
    e.stopPropagation()
    
    try {
      const response = await axios.post(`http://localhost:3001/chat/${currentUser}/${userId}`)
      
      if (response.data.messages.length > 0) {
        setMessages(response.data.messages)
        setChat(response.data.chatId)
      } else {
        const newChat = await axios.post("http://localhost:3001/chat/new", {
          userId1: currentUser,
          userId2: userId
        })
        setChat(newChat.data._id)
        setMessages([])
      }
      
      setUserSelected(allUsers.data.find(u => u._id === userId))
      setShowChat(true)
    } catch (err) {
      console.log("Erreur lors de la création/ouverture du chat", err)
    }
  }

  if (textSearch.trim()) {
    return allUsers.data
      .filter((user) => user.username.toLowerCase().includes(textSearch))
      .map((user) => (
        <div key={user._id} className="user" onClick={() => selectUser(userSearch)}>
          <div className="profile_mini">
            <img src={profile} alt="" className="cover" />
          </div>
          <div className="chatt_details">
            <div className="bold">{user.username}</div>
            <span className={user.isOnline ? "online-status" : "offline-status"}>
              {user.isOnline ? "En ligne" : "Hors ligne"}
            </span>
          </div>
          <button 
            onClick={(e) => handleNewChatClick(user._id, e)}
            className="user-plus-btn"
          >
            <FaPlus size={10} />
          </button>
          {user.unreadCount > 0 && (
            <span className="notification-badge" />
          )}
        </div>
      ))
  } 
  
  if (showAllUsers) {
    return (
      <div className="all-users-container">
        <div className="recent_users">
          {allUsers?.data?.map((user) => (
            <div key={user._id} className="user" onClick={() => selectUser(user)}>
              {user.urlAvatar ? (
                <div className="profile_minimum">
                  <img src={user.urlAvatar} alt="" className="cover" />
                </div>
              ) : (
                <div className="profile_minimum">
                  <img src={profile} alt="" className="cover" />
                </div>
              )}
              <div className="chatt_details">
                <div className="bold">{user?.username}</div>
                <span className={user.isOnline ? "online-status" : "offline-status"}>
                  {user.isOnline ? "En ligne" : "Hors ligne"}
                </span>
              </div>
              <button
                onClick={(e) => handleNewChatClick(user._id, e)}
                className="user-plus-btn"
                type="button"
              >
                <FaPlus size={10} />
              </button>
              {user.unreadCount > 0 && (
                <span className="notification-badge" />
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }
  return null
}

AllUsers.propTypes = {
  setIsLoadingMessage: PropTypes.func.isRequired,
  setShowChat: PropTypes.func.isRequired,
  allUsers: PropTypes.shape({
    data: PropTypes.arrayOf(PropTypes.shape({
      _id: PropTypes.string,
      username: PropTypes.string,
      urlAvatar: PropTypes.string,
      isOnline: PropTypes.bool,
      unreadCount: PropTypes.number
    }))
  }).isRequired,
  setUserSelected: PropTypes.func.isRequired,
  currentUser: PropTypes.string.isRequired,
  setChat: PropTypes.func.isRequired,
  setMessages: PropTypes.func.isRequired,
  userSearch: PropTypes.string,
  textSearch: PropTypes.string.isRequired,
  showAllUsers: PropTypes.bool.isRequired
}

AllUsers.defaultProps = {
  userSearch: ""
}

export default AllUsers
