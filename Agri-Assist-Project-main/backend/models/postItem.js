const mongoose = require("mongoose");

const Schema = mongoose.Schema;
const ItemSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            index: {
                sparse: true
            }
        },
        yieldType: {
            type: String,
            required: true,
            enum: ['veg', 'fruit', 'grain', 'other']
        },
        price: {
            type: Number,
            required: true
        },
        unit: {
            type: String,
            required: true,
            default: 'KG'
        },
        availableStock: {
            type: Number,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        itemPictures: [
            {
                id: {
                    type: String
                },
                name: {
                    type: String
                }
            }
        ],
        status: {
            type: Boolean,
            default: true
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "RegisterSchema",
            required: true,
            index: {
                sparse: true
            }
        },
        createdAt: {
            type: Date
        },
        updatedAt: {
            type: Date
        }
    },
    {
        timestamps: {
            currentTime: () => Date.now()
        },
    }
);

const PostItem = mongoose.model("PostItem", ItemSchema);
module.exports = PostItem;
