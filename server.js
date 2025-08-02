const express = require("express");
const UserRouter = require("./routes/UserRouter");
const logger = require("./middlewares/logger");
const ProjectRouter = require("./routes/ProjectRounter");
const TaskRouter = require("./routes/TaskRouter");
const app = express();
require("dotenv").config();
require("./config/db");

app.use(express.json());

app.use("/api", logger, UserRouter);

app.use("/app", logger, ProjectRouter);

app.use("/todo", logger, TaskRouter);

app.listen(3000, () => {
  console.log("Server is running");
});
