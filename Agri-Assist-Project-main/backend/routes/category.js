const path = require("path");
const postitem = require("../models/postItem");
const { requireSignin, userMiddleware } = require("../middleware");
const express = require("express");
const router = express.Router();
const { upload } = require('../config/cloudinary');

router.post(
    "/postitem",
    requireSignin,
    userMiddleware,
    upload.array("itemPictures"),
    async (req, res) => {
        try {
            console.log("Hitted the POST successfully ");
            const { yieldType, name, price, availableStock, unit, description } = req.body;
            
            if (!yieldType || !name || !price || !availableStock || !unit || !description) {
                return res.status(400).json({ error: "All fields are required." });
            }

            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ error: "No files uploaded" });
            }

            // Cloudinary automatically uploads the files and provides URLs
            const itemPictures = req.files.map(file => ({
                url: file.path,
                publicId: file.filename
            }));

            // Save data to db
            const newPost = await postitem.create({
                name,
                yieldType,
                price: Number(price),
                availableQuantity: Number(availableStock),
                unit,
                description,
                itemPictures,
                createdBy: req.user._id,
            });

            await newPost.save();
            console.log("save completed");
            res.status(201).json({ message: "done" });
        } catch (err) {
            console.log(err);
            res.status(401).json({
                "Message is": err.message,
            });
        }
    }
);

// Get market prices for vegetables
router.get("/get-item", async (req, res) => {
    let data = [];
    stateInfo = req.body.stateInfo;
    const url = `https://vegetablemarketprice.com/market/${stateInfo}/today`;
    const response = await fetch(url);
    const body = await response.text()
    const $ = cheerio.load(body);
    console.log("vegetable names");
    $('tr').each((_, e) => {
        let _1 = $(e).find('td:nth-child(2)').text().replace(/(\s+)/g, ' ');
        let _2 = $(e).find('td:nth-child(3)').text().replace(/(\s+)/g, ' ');
        let _3 = $(e).find('td:nth-child(4)').text().replace(/(\s+)/g, ' ');
        let _4 = $(e).find('td:nth-child(5)').text().replace(/(\s+)/g, ' ');
        let _5 = $(e).find('td:nth-child(6)').text().replace(/(\s+)/g, ' ');
        data.push({
            vegetable_names: _1,
            wholesale_price: _2,
            retail_price: _3,
            shoppingmall_price: _4,
            units: _5
        });
    });
    res.json(data);
});

// Get item details with messages
router.get("/item/:id", (req, res) => {
    const { id } = req.params;
    postitem.find({ _id: id }).exec((err, item) => {
        if (err) return res.status(400).json({ Error: err });
        messageschema.find({ itemId: item[0]._id }).exec((err, answers) => {
            if (err) return res.status(400).json({ Error: err });
            res.status(200).json({
                Item: item,
                Answers: answers,
            });
        });
    });
});

router.post("/deleteitem", async (req, res) => {
    const { id } = req.body;
    console.log("Item id is :", id);
    try {
        const deleteitem = await postitem.findOneAndDelete({ _id: id });
        res.status(200).json({
            body: req.body,
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json(
            {
                "err": "Something went wrong!!"
            }
        )
    }
});

// Get user's phone number
router.get("/getnumber/:id", (req, res) => {
    const { id } = req.params;
    SignUp.find({ _id: id }).exec((err, user) => {
        res.status(200).json({
            Number: user[0].number,
        });
    });
});

// Get user's question
router.get("/getquestion/:id", (req, res) => {
    const { id } = req.params;
    postitem.find({ _id: id }).exec((err, item) => {
        if (err) return res.status(400).json({ Error: err });
        const createdBy = item[0].createdBy;
        SignUp.find({ _id: createdBy }).exec((err, user) => {
            res.status(200).json({
                Question: user[0].number,
            });
        });
    });
});

// Submit answer to a question
router.post("/submitAnswer", async (req, res) => {
    const { itemId, question, answer, givenBy, belongsTo } = req.body;

    const newmessage = await messageschema.create({
        itemId: itemId,
        belongsTo: belongsTo,
        question: question,
        answer: answer,
        givenBy: givenBy,
    });
    newmessage.save((error, item) => {
        if (error) return res.status(400).json({ error });
        if (item) return res.status(201).json({ item });
    });
});

// Get user's responses
router.get("/myresponses/:id", (req, res) => {
    const { id } = req.params;
    messageschema.find({ givenBy: id }).exec((err, item) => {
        if (err) return res.status(400).json({ Error: err });
        res.status(200).json({
            item: item,
        });
    });
});

// Get user's listings
router.get("/mylistings/:id", (req, res) => {
    const { id } = req.params;
    postitem.find({ createdBy: id }).exec((err, item) => {
        if (err) return res.status(400).json({ Error: err });
        res.status(200).json({
            item: item,
        });
    });
});

// Confirm response
router.post("/confirmResponse/:id", (req, res) => {
    const { id } = req.params;
    messageschema.updateOne(
        { _id: id },
        { $set: { response: req.body.response } },
        { upsert: false },
        (err, updatedMessage) => {
            if (err) return res.status(400).json({ msg: err });
            res.status(200).json({ msg: "Updated" });
        }
    );
});

module.exports = router;
