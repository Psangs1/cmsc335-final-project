const path = require("path");
require("dotenv").config({
   path: path.resolve(__dirname, ".env"),
});

const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");

const Contact = require("./models/Contact.js");

const portNumber = process.argv[2] || process.env.PORT || 3000;
const app = express();

app.set("view engine", "ejs");
app.set("views", __dirname);

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

(async () => {
   try {
      await mongoose.connect(process.env.MONGO_CONNECTION_STRING);

      app.get("/", (req, res) => {
         res.render("index");
      });

      app.post("/lookup", async (req, res) => {
         const phone = req.body.phone;
         const apiKey = process.env.NUMVERIFY_API_KEY;
         const url = `http://apilayer.net/api/validate?access_key=${apiKey}&number=${encodeURIComponent(phone)}`;
         const response = await fetch(url);
         const data = await response.json();

         res.render("lookup-result", {
            lookupResult: data,
            searchedNumber: phone,
         });
      });

      const contactsRouter = express.Router();

      contactsRouter.get("/", async (req, res) => {
         const contacts = await Contact.find({});
         res.render("contacts", { contacts });
      });

      contactsRouter.post("/add", async (req, res) => {
         await Contact.create({
            name: req.body.name,
            phone: req.body.phone,
            email: req.body.email,
            notes: req.body.notes,
            country: req.body.country,
            lineType: req.body.lineType,
         });
         res.redirect("/contacts");
      });

      contactsRouter.post("/delete/:id", async (req, res) => {
         await Contact.findByIdAndDelete(req.params.id);
         res.redirect("/contacts");
      });

      contactsRouter.post("/clear", async (req, res) => {
         await Contact.deleteMany({});
         res.redirect("/contacts");
      });

      app.use("/contacts", contactsRouter);

      app.listen(portNumber, () => {
         console.log(`Server running on port ${portNumber}`);
      });
   } catch (err) {
      console.error(err);
   }
})();
