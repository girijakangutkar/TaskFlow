const express = require("express");
const ProjectModel = require("../models/ProjectModel");
const authMiddleware = require("../middlewares/authMiddleware");
const redis = require("../config/redis");
const ProjectRouter = express.Router();

ProjectRouter.get(
  "/showProjects",
  authMiddleware(["user", "admin"]),
  async (req, res) => {
    try {
      let query = {};
      if (req.role == "user") {
        query.userId = req.userId;
      }
      console.log("Query filter:", query);

      let cached = await redis.get("projects");
      if (cached) {
        return res
          .status(200)
          .json({ msg: "Data from catch", data: JSON.parse(cached) });
      }

      const data = await ProjectModel.find(query);
      await redis.set("projects", JSON.stringify(data), "Ex", 60);
      res.status(200).json({ msg: "data fetched from DB", data: data });
    } catch (error) {
      res
        .status(500)
        .json({ error: "Something went wrong", error: error.message });
    }
  }
);

ProjectRouter.post(
  "/addProject",
  authMiddleware(["user", "admin"]),
  async (req, res) => {
    try {
      let newProject = req.body;
      newProject.userId = req.userId;
      const addData = await ProjectModel.create({
        ...newProject,
        userId: req.userId,
        members: [req.userId],
      });
      redis.del("projects");
      res.status(201).json({
        msg: "Project added successfully",
        addData: addData,
      });
    } catch (error) {
      res
        .status(500)
        .json({ error: "Something went wrong", error: error.message });
    }
  }
);

ProjectRouter.put(
  "/editProject/:projectId",
  authMiddleware(["admin"]),
  async (req, res) => {
    try {
      let projectId = req.params.projectId;
      let updateData = req.body;
      let isExists = await ProjectModel.findById(projectId);
      if (!isExists) {
        return res.status(404).json({ msg: "Project does not exists" });
      }
      const updates = await ProjectModel.findByIdAndUpdate(
        projectId,
        {
          ...updateData,
        },
        { new: true }
      );
      redis.del("projects");
      res.status(200).json({ msg: "Updated successfully", updates: updates });
    } catch (error) {
      res
        .status(500)
        .json({ error: "Something went wrong", error: error.message });
    }
  }
);

ProjectRouter.delete(
  "/deleteProject/:projectId",
  authMiddleware(["admin"]),
  async (req, res) => {
    try {
      let projectId = req.params.projectId;
      let isExists = await ProjectModel.findById(projectId);
      if (!isExists) {
        return res.status(404).json({ msg: "Project does not exists" });
      }
      await ProjectModel.findByIdAndDelete(projectId);
      redis.del("projects");
      res.status(200).json({ msg: "Deleted successfully" });
    } catch (error) {
      res
        .status(500)
        .json({ error: "Something went wrong", error: error.message });
    }
  }
);

module.exports = ProjectRouter;
