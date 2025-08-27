const User = require('../models/userModel')
const jwt = require("jsonwebtoken")
const bcrypt = require('bcrypt') // 1. Ajout de bcrypt
const { validationResult } = require('express-validator')

const addUser = async (req, res) => { // 2. Passage en async/await pour bcrypt
    const errors = validationResult(req)

    if (!errors.isEmpty()) {
        return res.status(400).json({
            method: req.method,
            status: res.statusCode,
            errors: errors.array()
        })
    }

    try {
        // 3. Cryptage du mot de passe (nouveau code)
        const hashedPassword = await bcrypt.hash(req.body.password, 10)
        
        const newUser = new User({
            username: req.body.username,
            password: hashedPassword, // On remplace par le hash
            urlAvatar: req.body.urlAvatar
        })

        await newUser.save()
        res.status(201).json({ "message": "User created successfully" })

    } catch (err) {
        res.status(400).json({ "message": "error creating user " + err.message })
    }
}

const login = async (req, res) => { // 4. Passage en async/await pour bcrypt
    try {
        const user = await User.findOne({ username: req.body.username })
        if (!user) {
            return res.status(401).send({ message: "user not found" })
        }

        // 5. Vérification du mot de passe crypté (nouveau code)
        const isMatch = await bcrypt.compare(req.body.password, user.password)
        if (!isMatch) {
            return res.status(401).send({ message: "Invalid password" })
        }

        const payload = {
            username: user.username,
            id: user._id
        }
        const token = jwt.sign(payload, "mykey", { expiresIn: "1d" })
        return res.status(200).json({
            message: "login successfully",
            token: "Bearer " + token,
            user: user.username,
            userAvatar: user.urlAvatar,
            id: user._id
        })

    } catch (err) {
        console.log("error: " + err)
        res.status(500).send({ message: "Server error" })
    }
}

// Les autres fonctions restent identiques
const secretRoute = (req, res) => { 
    return res.status(200)               
}

const getAllUser = async (req, res) => { 
    const users = await User.find({ _id: { $ne: req.params.id } })
    res.json(users)
}

module.exports = {
    addUser,
    login,
    secretRoute,
    getAllUser
}