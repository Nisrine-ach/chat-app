const { 
  createOrGetChat,
  createNewChat,
  userChats 
} = require('../controllers/chatController')

const router = require('express').Router()

router.get("/:userId", userChats)
router.post("/:firstId/:secondId", createOrGetChat)
router.post("/new", createNewChat)

module.exports = router