const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: { type: String, default: "User", require },
  email: { type: String, unique: true, require },
  password: { type: String, require },
  role: { type: String, default: "user" },
});

const UserModel = mongoose.model("users", UserSchema);

module.exports = UserModel;
