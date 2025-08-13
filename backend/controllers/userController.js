import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

// Helper: Create JWT
const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};


// REGISTER USER

const registerUser = async (req, res) => {
  const { name, password, email } = req.body;

  try {
    // 1. Check required fields
    if (!name || !email || !password) {
      return res.json({ success: false, message: "All fields are required" });
    }

    // 2. Check if user exists
    const exists = await userModel.findOne({ email });
    if (exists) {
      return res.json({ success: false, message: "User already exists" });
    }

    // 3. Validate email
    if (!validator.isEmail(email)) {
      return res.json({ success: false, message: "Please enter a valid email" });
    }

    // 4. Validate password length
    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    // 5. Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 6. Create new user
    const newUser = new userModel({
      name,
      email,
      password: hashedPassword,
    });

    const user = await newUser.save();

    // 7. Create token
    const token = createToken(user._id);

    return res.json({ success: true, token });
  } catch (error) {
    console.log(error("Error in registerUser:", error));
    return res.json({ success: false, message: error.message });
  }
};


// LOGIN USER

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Validate inputs
    if (!email || !password) {
      return res.json({ success: false, message: "All fields are required" });
    }

    // 2. Find user
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "User does not exist" });
    }

    // 3. Compare passwords
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    // 4. Create token
    const token = createToken(user._id);
    return res.json({ success: true, token });
  } catch (error) {
    console.log(error("Error in loginUser:", error));
    return res.json({ success: false, message: error.message });
  }
};

export { loginUser, registerUser };
