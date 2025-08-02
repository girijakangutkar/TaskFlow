const mongoose = require("mongoose");

const ProjectSchema = new mongoose.Schema({
  name: { type: String },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  deadLine: {
    type: Date,
  },
  member: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  status: {
    type: String,
    enum: ["completed", "pending", "inProgress"],
    default: "pending",
  },
});

const ProjectModel = mongoose.model("projects", ProjectSchema);

module.exports = ProjectModel;
