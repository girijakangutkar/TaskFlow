const express = require("express");
const TaskModel = require("../models/TaskModel");
const authMiddleware = require("../middlewares/authMiddleware");
const redis = require("../config/redis");
const TaskRouter = express.Router();

TaskRouter.get(
  "/tasks",
  authMiddleware(["admin", "user"]),
  async (req, res) => {
    try {
      let query = {};
      if (req.role == "user") {
        query.userId = req.userId;
      }
      let cached = await redis.get("tasks");

      if (cached) {
        return res
          .status(200)
          .json({ msg: "Data from Cached", data: JSON.parse(cached) });
      }
      const showData = await TaskModel.find(query);
      await redis.set("tasks", JSON.stringify(showData), "Ex", 60);
      res.status(200).json({ msg: "Tasks from DB", data: showData });
    } catch (error) {
      res
        .status(500)
        .json({ msg: "Something went wrong", error: error.message });
    }
  }
);

TaskRouter.post(
  "/addTask",
  authMiddleware(["admin", "user"]),
  async (req, res) => {
    try {
      const newTask = req.body;
      newTask.userId = req.userId;
      let addTask = await TaskModel.create({ ...newTask, userId: req.userId });
      await redis.del("tasks");
      res.status(201).json({ msg: "task added successfully", task: addTask });
    } catch (error) {
      res
        .status(500)
        .json({ msg: "Something went wrong", error: error.message });
    }
  }
);

TaskRouter.put(
  "/editTask/:taskId",
  authMiddleware(["admin"]),
  async (req, res) => {
    try {
      let taskId = req.params.taskId;
      let updateData = req.body;
      let isExists = await TaskModel.findById(taskId);
      if (!isExists) {
        return res.status(404).json({ msg: "Task does not exists" });
      }
      const updates = await TaskModel.findByIdAndUpdate(
        taskId,
        {
          ...updateData,
        },
        { new: true }
      );
      await redis.del("tasks");
      res.status(200).json({ msg: "Updated successfully", updates: updates });
    } catch (error) {
      res
        .status(500)
        .json({ error: "Something went wrong", error: error.message });
    }
  }
);

TaskRouter.delete(
  "/deleteTask/:taskId",
  authMiddleware(["admin"]),
  async (req, res) => {
    try {
      let taskId = req.params.taskId;
      let isExists = await TaskModel.findById(taskId);
      if (!isExists) {
        return res.status(404).json({ msg: "Task does not exists" });
      }
      await TaskModel.findByIdAndDelete(taskId);
      await redis.del("tasks");
      res.status(200).json({ msg: "Deleted successfully" });
    } catch (error) {
      res
        .status(500)
        .json({ error: "Something went wrong", error: error.message });
    }
  }
);

module.exports = TaskRouter;
