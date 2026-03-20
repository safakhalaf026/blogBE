const mongoose = require("mongoose");

const ramadanPostSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },

    day: {
        type: Number,
        required: true,
        unique: true
    },

    title: {
        type: String,
        required: true,
    },

    content: {
        type: String,
        required: true,
    },

    feelings: {
        type: String,
        required: true,
    },

    futoorName: {
        type: String,
    },

    futoorImage: {
        type: String,
    },

    suhoorName: {
        type: String,
    },

    suhoorImage: {
        type: String,
    },

    micellName: {
        type: String,
    },

    micellImage: {
        type: String,
    }
}, { timestamps: true });

module.exports = mongoose.model("RamadanPost", ramadanPostSchema);
