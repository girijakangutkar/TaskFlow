const mongoose = require("mongoose");

mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    family: 4,
  })
  .then(() => {
    console.log("DataBase connected");
  })
  .catch((err) => {
    console.log("Cannot connect to the db", err.message);
  });
