// const express = require('express');
// const router = express.Router();
// const fs = require('fs');
// const path = require('path');

// router.get('/', (req, res) => {
//   try {
//     const data = fs.readFileSync(path.join(__dirname, '../../ml-model/logs/attacks.json'), 'utf8');
//     const logs = JSON.parse(data);
//     res.json(logs);
//   } catch (error) {
//     res.json([]);
//   }
// });

// module.exports = router;



const express = require("express");
const router = express.Router();
const axios = require("axios");

router.post("/detect", async (req, res) => {

    try {

        const response = await axios.post(
            "https://hospital-intrusion-detection-systems-4.onrender.com/predict",
            {
                features: req.body.features
            }
        );

        res.json(response.data);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: "ML Server Error"
        });

    }

});

module.exports = router;