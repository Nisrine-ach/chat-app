const { Schema, Mongoose, default: mongoose } = require('mongoose')

const messageSchema = new Schema({
    chatId: {
        type: String
    },
    senderId: {
        type: String
    },
    text: {
        type: String
    },
    urlImageDb: {
        type: String   
    },
    urlDocumentDb: {
        type: String
    },
    documentName: {
        type: String
    },
    documentSize: {
        type: Number
    }
}, {
    timestamps: true
})

const messageModel = mongoose.model('Message', messageSchema)
    
module.exports = messageModel