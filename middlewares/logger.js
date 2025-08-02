const fs = require("fs");

const logger = (req, res, next) => {
  const logs = `Method: ${req.method} - URL : ${req.url} \n`;
  fs.appendFileSync("./logs.txt", logs);
  next();
};

module.exports = logger;
