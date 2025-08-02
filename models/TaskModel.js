const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema({
  name: { type: String },
  assignTo: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  deadLine: { type: Date },
  status: {
    type: String,
    enum: ["completed", "pending", "inProgress"],
    default: "pending",
  },
});

const TaskModel = mongoose.model("tasks", TaskSchema);

module.exports = TaskModel;
