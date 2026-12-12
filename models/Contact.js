const mongoose = require("mongoose");

const contactsSchema = new mongoose.Schema({
   name: {
      type: String,
      required: true,
   },
   phone: {
      type: String,
      required: true,
   },
   email: {
      type: String,
      default: "",
   },
   notes: {
      type: String,
      default: "",
   },
   country: {
      type: String,
      default: "",
   },
   lineType: {
      type: String,
      default: "",
   },
   createdAt: {
      type: Date,
      default: () => Date.now(),
      immutable: true,
   },
   favorite: {
      type: Boolean,
      default: false,
   },
});

const Contact = mongoose.model("Contact", contactsSchema);
module.exports = Contact;
