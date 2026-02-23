const { User, Booking } = require("../models/index");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
require("dotenv").config();
const sendEmail = require("../utils/sendEmail");

module.exports.signupPost = async (req, res) => {
  try {
    const { password, name, email, phone, address } = req.body;

    // Validate required fields
    if (!password || !email || !name) {
      return res.status(400).json({ message: "Email, password and name are required!" });
    }

    // Validate field lengths
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long!" });
    }

    // Validate email format
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      return res.status(400).json({ message: "Invalid email format!" });
    }

    // Check if user already exists
    const foundUser = await User.findOne({ email });
    if (foundUser) {
      return res.status(400).json({ message: "Email already registered!" });
    }    // Create new user (password will be hashed by the pre-save middleware)
    const user = await User.create({      email,
      password,
      name,
      phone,
      address,
      role: 'user', // default role
      active: true,
    });

    // Send welcome email without blocking signup success.
    await sendEmail({
      to: user.email,
      subject: "🎉 Welcome to LuxeStay – Your Dream Hotel Booking Awaits!",
      html: `
  <div style="font-family: 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: auto; background: #fff; border: 1px solid #ddd; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
    <div style="background: linear-gradient(135deg, #4f46e5, #3b82f6); padding: 20px 30px; color: #fff;">
      <h1 style="margin: 0;">Welcome, ${user.name}!</h1>
      <p style="margin: 5px 0 0;">Thanks for joining <strong>LuxeStay</strong> – Your gateway to luxury stays!</p>
    </div>

    <div style="padding: 30px;">
      <p style="font-size: 16px; color: #444;">
        We’re thrilled to have you on board. Whether you’re planning a weekend escape or a month-long retreat, we’ve got the perfect stay waiting for you.
      </p>

      <div style="text-align: center; margin: 30px 0;">
        <a href="https://yourhotelapp.com/explore" style="background: #4f46e5; color: white; padding: 14px 24px; border-radius: 8px; text-decoration: none; font-size: 16px;">
          🔍 Start Exploring Hotels
        </a>
      </div>

      <p style="font-size: 15px; color: #555;">
        Need help? Our 24/7 support team is always here for you. Just hit reply to this email or visit our help center.
      </p>

      <p style="font-size: 15px; color: #555;">Happy booking,<br><strong>The LuxeStay Team</strong></p>
    </div>

    <div style="background: #f3f4f6; padding: 15px 30px; text-align: center; font-size: 13px; color: #777;">
      You’re receiving this email because you signed up on LuxeStay.<br>
      <a href="https://yourhotelapp.com/unsubscribe" style="color: #4f46e5; text-decoration: none;">Unsubscribe</a>
    </div>
  </div>
      `,
    }).catch((emailError) => {
      console.error("Welcome email failed:", emailError.message || emailError);
    });

    // Generate JWT token
    const token = jwt.sign({ userid: user._id }, process.env.JWT_SECRET, { expiresIn: "3d" }); // Return success response
    return res.status(201).json({
      message: "Signup successful!",
      token,
      user: {
        _id: user._id,        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Signup Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
module.exports.loginPost = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required!" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "No account found with this email!" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password!" });
    }

    // Check if user is active
    if (user.active === false) {
      return res.status(403).json({ message: "Account is deactivated" });
    }

    const token = jwt.sign({ userid: user._id }, process.env.JWT_SECRET, { expiresIn: "3d" });
    return res.status(200).json({
      message: "Login successful!",
      token,      user: {        email: user.email,
        name: user.name,
        role: user.role,
        active: user.active,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Admin user management routes
module.exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    console.error("Get All Users Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { makeAdmin } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }    // Update role based on makeAdmin flag
    if (typeof makeAdmin === "boolean") {
      user.role = makeAdmin ? 'admin' : 'user';
      await user.save();
      return res.json({ message: "User updated successfully", user });
    }

    res.status(400).json({ message: "Invalid update data" });
  } catch (error) {
    console.error("Update User Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if user has any bookings
    const bookings = await Booking.find({ user: id });
    if (bookings.length > 0) {
      // Instead of deleting, mark as inactive
      user.active = false;
      await user.save();
      return res.json({ message: "User has been deactivated" });
    }

    // If no bookings, proceed with deletion
    await User.findByIdAndDelete(id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete User Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Profile update route
module.exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { name, email, phone, address, currentPassword, newPassword } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Validate email format if provided
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Validate phone format if provided
    if (phone && !/^\+?[\d\s-]{10,}$/.test(phone)) {
      return res.status(400).json({ message: "Invalid phone number format" });
    }

    // If changing password, verify current password
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: "Current password is required to set new password" });
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);

      if (!isMatch) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }
      if (newPassword.length < 8) {
        return res.status(400).json({ message: "New password must be at least 8 characters long" });
      }
      // Let the pre-save middleware handle the password hashing
      user.password = newPassword;
    }

    // Update user fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (address) user.address = address;

    await user.save();

    // Generate new token
    const token = jwt.sign({ userid: user._id }, process.env.JWT_SECRET, { expiresIn: "3d" });
    res.json({
      message: "Profile updated successfully",
      token,
      user: {
        name: user.name,
        email: user.email,        phone: user.phone,
        address: user.address,
        roles: user.roles,
        active: user.active,
      },
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Forgot Password route
module.exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required!" });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "No account found with this email!" });
    }

    // Generate a random 6-digit code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Set reset code and expiration (15 minutes from now)
    user.resetCode = resetCode;
    user.resetCodeExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save();

    // Send reset code via email
    const { sendResetCode } = require("../utils/emailService");
    const emailSent = await sendResetCode(email, resetCode);

    if (!emailSent) {
      return res.status(500).json({ message: "Failed to send reset code. Please try again." });
    }

    return res.json({
      message: "Reset code has been sent to your email",
      development: process.env.NODE_ENV === "development" ? { resetCode } : undefined,
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Reset Password route
module.exports.resetPassword = async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body;

    if (!email || !resetCode || !newPassword) {
      return res.status(400).json({ message: "All fields are required!" });
    }

    // Validate password length
    if (newPassword.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long" });
    }

    // Find user by email
    const user = await User.findOne({
      email,
      resetCode,
      resetCodeExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset code" });
    }

    // Update password
    user.password = newPassword;
    user.resetCode = null;
    user.resetCodeExpires = null;
    await user.save();

    return res.json({ message: "Password has been reset successfully" });
  } catch (error) {
    console.error("Reset Password Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
