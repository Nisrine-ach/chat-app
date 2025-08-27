const { mongoose, Schema } = require('mongoose')

require('dotenv').config()


const db_url = process.env.DB_URL 

mongoose.connect(db_url)
    .then(() => {
        console.log("connexion done!")
    })
    .catch( err => { 
        console.log("error: " + err)
    })

const userSchema = new Schema({
    username: {
        type: String,
        unique: true
    },
    password: {
        type: String
    },
    urlAvatar: {
        type: String
    },
    // Ajoutez ces 2 nouveaux champs
    status: {
        type: String,
        enum: ['online', 'offline'],
        default: 'offline'
    },
    lastActive: {
        type: Date,
        default: Date.now
    }
})

const UserModel = mongoose.model('User', userSchema)

module.exports = UserModel