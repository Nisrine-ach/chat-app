const ChatModel = require("../models/chatModel")
const MessageModel = require("../models/messageModel")

exports.createOrGetChat = async (req, res) => {
  try {
    const { firstId, secondId } = req.params
    
    let chat = await ChatModel.findOne({
      members: { $all: [firstId, secondId] }
    })

    if (!chat) {
      chat = new ChatModel({
        members: [firstId, secondId]
      })
      await chat.save()
      return res.status(201).json({
        messages: [],
        chatId: chat._id
      })
    }

    const messages = await MessageModel.find({ chatId: chat._id }).sort({ createdAt: 1 })
    res.status(200).json({
      messages,
      chatId: chat._id
    })
    
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

exports.createNewChat = async (req, res) => {
  try {
    const { userId1, userId2 } = req.body

    const existingChat = await ChatModel.findOne({
      members: { $all: [userId1, userId2] }
    })

    if (existingChat) {
      const messages = await MessageModel.find({ chatId: existingChat._id }).sort({ createdAt: 1 })
      return res.status(200).json({
        messages,
        chatId: existingChat._id
      })
    }

    const newChat = new ChatModel({
      members: [userId1, userId2]
    })

    await newChat.save()
    res.status(201).json({
      messages: [],
      chatId: newChat._id
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

exports.userChats = (req, res) => {
  ChatModel.find({
    members: { $in: [req.params.userId] }
  })
    .then((result) => res.status(200).json(result))
    .catch((err) => res.status(500).json(err))
}