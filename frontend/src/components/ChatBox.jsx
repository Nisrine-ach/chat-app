/* eslint-disable react/prop-types */
import axios from "axios"
import React, { useEffect, useRef, useState } from "react"
import { io } from "socket.io-client"
import ScrollToBottom from "react-scroll-to-bottom"
import profile from "../img/contact.png"
import Loader from "./Loader"

const ChatBox = ({
  isLoadingMessage,
  userSelected,
  currentUser,
  setMessages,
  messages,
  chat,
}) => {
  const [sendMessage, setSendMessage] = useState("")
  const [selectedFiles, setSelectedFiles] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const socket = useRef()

  useEffect(() => {
    socket.current = io("http://localhost:8800")
    socket.current.emit("new-user", currentUser)
    socket.current.emit("join-room", chat)
  }, [chat, currentUser])

  useEffect(() => {
    socket.current.on("receive-message", (data) => {
      setMessages((prev) => [...prev, data])
    })
  }, [messages, setMessages])

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const handleFileChange = (files, type) => {
    if (!files.length) return

    const newFiles = Array.from(files).map((file) => ({
      file,
      type,
      name: file.name,
      size: formatFileSize(file.size),
      extension: file.name.split(".").pop().toLowerCase(),
    }))

    setSelectedFiles((prev) => [...prev, ...newFiles])
  }

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const uploadToCloudinary = async (file, type) => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append(
      "upload_preset",
      type === "image" ? "myImage" : "myDocuments"
    )

    // 👉 Toujours utiliser "auto" pour supporter images + pdf/docx/txt
    const endpoint = `https://api.cloudinary.com/v1_1/deuutxkyz/auto/upload`

    try {
      const response = await axios.post(endpoint, formData, {
        onUploadProgress: (progressEvent) => {
          console.log(
            `Upload ${type}:`,
            Math.round((progressEvent.loaded * 100) / progressEvent.total)
          )
        },
      })
      return response.data.secure_url
    } catch (error) {
      console.error(`Erreur upload ${type}:`, error)
      throw error
    }
  }

  const newMessage = async (event) => {
    event.preventDefault()
    if (isLoading || (!sendMessage.trim() && selectedFiles.length === 0)) return

    console.log("=== DÉBUT ENVOI ===")
    setIsLoading(true)

    try {
      console.log("Fichiers à envoyer:", selectedFiles)

      const uploadPromises = selectedFiles.map((file) => {
        console.log(`Upload ${file.type} ${file.name}...`)
        return uploadToCloudinary(file.file, file.type)
      })

      const uploadedUrls = await Promise.all(uploadPromises)
      console.log("URLs reçues:", uploadedUrls)

      const body = {
        chatId: chat,
        senderId: currentUser,
        text: sendMessage,
        ...(selectedFiles.some((f) => f.type === "image") && {
          urlImageDb:
            uploadedUrls[selectedFiles.findIndex((f) => f.type === "image")],
        }),
        ...(selectedFiles.some((f) => f.type === "document") && {
          urlDocumentDb:
            uploadedUrls[selectedFiles.findIndex((f) => f.type === "document")],
          documentName: selectedFiles.find((f) => f.type === "document")?.name,
        }),
      }

      console.log("Body à envoyer:", body)

      const response = await axios.post(
        "http://localhost:3001/message/newMessage",
        body
      )

      setMessages((prev) => [...prev, response.data])
      socket.current.emit("send-message", response.data)

      setSendMessage("")
      setSelectedFiles([])
    } catch (error) {
      console.error("ERREUR COMPLÈTE:", error.response?.data || error.message)
      alert(`Échec de l'envoi: ${error.message}`)
    } finally {
      setIsLoading(false)
      console.log("=== FIN ENVOI ===")
    }
  }

  const getFileIcon = (extension) => {
    switch (extension?.toLowerCase()) {
      case "pdf":
        return "📄"
      case "doc":
      case "docx":
        return "📝"
      case "txt":
        return "📃"
      case "png":
      case "jpg":
      case "jpeg":
        return "🖼️"
      default:
        return "📎"
    }
  }

  const allMessages = messages?.map((message) => {
    const statutMessage = currentUser === message.senderId ? "outcome" : "income"
    const date = new Date(message.createdAt)
    const formattedTime = `${date.getHours()}:${date.getMinutes()
      .toString()
      .padStart(2, "0")}`

    return (
      <div key={message._id} className={statutMessage}>
        {message.text && <div className="message">{message.text}</div>}

        {/* Carte pour les documents */}
        {message.urlDocumentDb && (
          <div className="file-card">
            <div className="file-icon">
              {getFileIcon(message.documentName?.split(".").pop())}
            </div>
            <div className="file-info">
              <div className="file-name">
                {message.documentName || "Document"}
              </div>
              <div className="file-meta">
                <span className="file-type">
                  {message.documentName?.split(".").pop()?.toUpperCase() ||
                    "FILE"}
                </span>
                <span className="file-size">
                  {formatFileSize(message.documentSize || 0)}
                </span>
              </div>
            </div>
            <a
              href={message.urlDocumentDb}
              download={message.documentName}
              className="download-btn"
              title="Télécharger"
            >
              <i className="las la-download"></i>
            </a>
          </div>
        )}

        {/* Carte pour les images */}
        {message.urlImageDb && (
          <div className="image-card">
            <div className="image-container">
              <img
                src={message.urlImageDb}
                alt="Image envoyée"
                onClick={() => window.open(message.urlImageDb, "_blank")}
              />
            </div>
            <a
              href={message.urlImageDb}
              download={`image-${date.getTime()}.jpg`}
              className="download-btn"
              title="Télécharger"
            >
              <i className="las la-download"></i>
            </a>
          </div>
        )}

        <div className="message-time">{formattedTime}</div>
      </div>
    )
  })

  return (
    <>
      <div className="chatt_box">
        <div className="chatt_header">
          {userSelected.urlAvatar ? (
            <img src={userSelected.urlAvatar} alt="" className="cover" />
          ) : (
            <img src={profile} alt="" className="cover" />
          )}
          <div className="chatting_name">
            <div className="bold fs-5 mb-0">{userSelected.username}</div>
            <span className="small_light">Online</span>
          </div>
        </div>

        {isLoadingMessage ? (
          <Loader />
        ) : (
          <ScrollToBottom className="chatt_body">{allMessages}</ScrollToBottom>
        )}

        {selectedFiles.length > 0 && (
          <div className="file-preview-container">
            <div className="file-preview-title">Fichiers sélectionnés :</div>
            <div className="file-preview-list">
              {selectedFiles.map((file, index) => (
                <div key={index} className="file-preview-item">
                  <div className="file-preview-icon">
                    {getFileIcon(file.extension)}
                  </div>
                  <div className="file-preview-info">
                    <div className="file-preview-name">{file.name}</div>
                    <div className="file-preview-size">{file.size}</div>
                  </div>
                  <button
                    type="button"
                    className="file-preview-remove"
                    onClick={() => removeFile(index)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={newMessage}>
          <div className="chatt_footer">
            <div className="d-flex align-items-start">
              <div className="message_type">
                <input
                  className="input_blank"
                  value={sendMessage}
                  placeholder="Tapez votre message..."
                  onChange={(e) => setSendMessage(e.target.value)}
                  disabled={isLoading}
                />

                <label htmlFor="image" className="attachment-button">
                  <i className="las la-camera"></i>
                  <input
                    type="file"
                    id="image"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      handleFileChange(e.target.files, "image")
                      e.target.value = ""
                    }}
                  />
                </label>

                <label htmlFor="document" className="attachment-button">
                  <i className="las la-paperclip"></i>
                  <input
                    type="file"
                    id="document"
                    accept=".pdf,.doc,.docx,.txt,.rtf"
                    hidden
                    onChange={(e) => {
                      handleFileChange(e.target.files, "document")
                      e.target.value = ""
                    }}
                  />
                </label>
              </div>

              <button type="submit" className="btn-core" disabled={isLoading}>
                {isLoading ? (
                  <i className="las la-spinner la-spin"></i>
                ) : (
                  <i className="las la-paper-plane"></i>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      <style>{`
        .attachment-button {
          cursor: pointer;
          margin-left: 10px;
          padding: 8px;
          border-radius: 50%;
          background: #f0f2f5;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          transition: all 0.2s;
        }
        
        .attachment-button:hover {
          background: #e4e6eb;
        }
        
        .file-preview-container {
          padding: 12px;
          background: #f8f9fa;
          border-top: 1px solid #e9ecef;
        }
        
        .file-preview-item {
          display: flex;
          align-items: center;
          padding: 8px;
          background: white;
          border-radius: 8px;
          margin-bottom: 8px;
          box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }
        
        .file-preview-remove {
          margin-left: auto;
          background: none;
          border: none;
          color: #dc3545;
          cursor: pointer;
        }
        
        /* Styles pour les cartes de fichiers */
        .file-card {
          display: flex;
          align-items: center;
          padding: 12px;
          background: #f8f9fa;
          border-radius: 8px;
          margin-top: 8px;
          border: 1px solid #e9ecef;
          max-width: 300px;
          position: relative;
        }

        .file-icon {
          font-size: 28px;
          margin-right: 12px;
          color: #e74c3c;
        }

        .file-info {
          flex: 1;
          min-width: 0;
        }

        .file-name {
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .file-meta {
          display: flex;
          gap: 8px;
          font-size: 12px;
          color: #7f8c8d;
          margin-top: 4px;
        }

        /* Styles pour les cartes d'images */
        .image-card {
          position: relative;
          margin-top: 8px;
          max-width: 250px;
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid #e9ecef;
        }

        .image-container img {
          width: 100%;
          height: auto;
          display: block;
          cursor: pointer;
        }

        /* Bouton de téléchargement */
        .download-btn {
          position: absolute;
          right: 10px;
          bottom: 10px;
          background: rgba(0,0,0,0.7);
          color: white;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .download-btn:hover {
          background: rgba(0,0,0,0.9);
          transform: scale(1.1);
        }

        .message-time {
          font-size: 12px;
          color: #7f8c8d;
          text-align: right;
          margin-top: 4px;
        }
        
        .btn-core:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .la-spin {
          animation: spin 1s infinite linear;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  )
}

export default ChatBox
