const jwt = require("jsonwebtoken");

const authMiddleware = (role) => {
  return (req, res, next) => {
    try {
      let token = req.headers?.authorization?.split(" ")[1];
      if (!token) {
        return res.status(404).json({ msg: "Token is missing" });
      }

      if (token) {
        let decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log("Decoded token:", decoded);
        if (role.includes(decoded.role)) {
          req.userId = decoded.userId;
          req.role = decoded.role;
          console.log(decoded);
          next();
        } else {
          res.status(203).json({ msg: "Unauthorize access" });
        }
      }
    } catch (error) {
      res
        .status(500)
        .json({ msg: "Something went wrong", error: error.message });
    }
  };
};

module.exports = authMiddleware;
