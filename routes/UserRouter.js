const express = require("express");
const UserModel = require("../models/UserModel");
const UserRouter = express.Router();

const bcrypt = require("bcrypt");
const saltRounds = 10;

const jwt = require("jsonwebtoken");

const nodemailer = require("nodemailer");

require("dotenv").config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

UserRouter.post("/signup", async (req, res) => {
  try {
    let { name, email, password, role } = req.body;
    let alreadyUser = await UserModel.findOne({ email });

    if (alreadyUser) {
      return res.status(203).json({ msg: "User already exists, please login" });
    }

    bcrypt.hash(password, saltRounds, async function (err, hash) {
      if (err) {
        res.status(203).json({ error: "Error while hashing the password" });
      } else {
        await UserModel.create({ name, email, password: hash, role });
        res.status(200).json({ msg: "User signup success" });
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" });
  }
});

UserRouter.post("/login", async (req, res) => {
  try {
    let { email, password } = req.body;
    let user = await UserModel.findOne({ email });

    if (!user) {
      return res
        .status(404)
        .json({ msg: "User does not exists please signup" });
    }
    let hash = user.password;
    bcrypt.compare(password, hash, function (err, result) {
      if (err) {
        res.status(203).json({ error: "Incorrect password" });
      }
      if (result) {
        let accessToken = jwt.sign(
          { userId: user._id, role: user.role },
          process.env.JWT_SECRET
        );
        res
          .status(200)
          .json({ msg: "User login success", accessToken: accessToken });
      } else {
        return res.status(403).json({ msg: "Wrong password" });
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" });
  }
});

UserRouter.post("/forgotPassword", async (req, res) => {
  try {
    let { email } = req.body;
    let user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(203).json({ msg: "User does not exists" });
    } else {
      let resetToken = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);
      let resetLink = `http://localhost:3000/api/resetPassword/?token=${resetToken}`;

      await transporter.sendMail({
        from: "task flow girija.kangutkar@gmail.com",
        to: user.email,
        subject: "Reset password",
        text: `Please reset your password with this link: ${resetLink}`,
      });
      res.status(200).json({ msg: "Success" });
    }
  } catch (error) {
    res.status(500).json({ msg: "Something went wrong", error: error.message });
  }
});

UserRouter.post("/resetPassword", async (req, res) => {
  try {
    const { newPassword } = req.body;
    let { token } = req.query;
    let decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded) {
      let user = await UserModel.findById(decoded.userId);
      if (!user) {
        return res.status(404).json({ msg: "unauthorize" });
      }

      bcrypt.hash(newPassword, 10, async function (err, hash) {
        if (err) {
          return res.status(401).json({ msg: "Cannot hash password" });
        } else {
          user.password = hash;
          await user.save();
          res.status(201).json({ msg: "password reset success" });
        }
      });
    }
  } catch (error) {
    res.status(500).json({ msg: "Something went wrong", error: error.message });
  }
});

module.exports = UserRouter;
