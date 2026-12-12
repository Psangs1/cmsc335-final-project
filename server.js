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
app.set("views", path.join(__dirname, "templates"));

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
         const lookupResult = response.ok ? await response.json() : null;
         const formattedPhone = lookupResult?.valid === true &&
            typeof lookupResult.international_format === "string"
            ? lookupResult.international_format.trim()
            : "";

         res.render("lookup-result", {
            lookupResult,
            searchedNumber: phone,
            formattedPhone,
         });
      });

      const contactsRouter = express.Router();

      contactsRouter.get("/", async (req, res) => {
         const contacts = await Contact.find({});
         res.render("contacts", { contacts });
      });

      contactsRouter.get("/favorites", async (req, res) => {
         const favorites = await Contact.find({favorite: true});
         res.render("favorites", { favorites });
      });

      contactsRouter.post("/add", async (req, res) => {
         const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
         if (!phone) {
            return res.status(400).send("A phone number is required.");
         }

         await Contact.create({
            name: req.body.name,
            phone,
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

      contactsRouter.post("/favorites/:id", async (req, res) => {
         const favorite = await Contact.findById(req.params.id);

         if (favorite) {
            favorite.favorite = !favorite.favorite;
            await favorite.save();
         }
         
         res.redirect(req.body.redir);
      });

      app.use("/contacts", contactsRouter);

      app.listen(portNumber, () => {
         console.log(`Server running on port ${portNumber}`);
      });
      
   } catch (err) {
      console.error(err);
   }
})();
