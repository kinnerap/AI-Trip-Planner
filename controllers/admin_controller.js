const Admin = require("../models/admin");
const User = require("../models/user");
const UserTrip = require("../models/user_trip");
const AiTrip = require("../models/ai_trip");
const Destination = require("../models/destination");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register Admin
exports.registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await Admin.create({
      name,
      email,
      password: hashedPassword
    });

    res.status(201).json({ message: "Admin registered", admin });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Login Admin
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ 
      message: "Login success", 
      token,
      admin: {
        name: admin.name,
        email: admin.email
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin creates User
exports.createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    res.status(201).json({ message: "User created", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}, "-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Toggle block user
exports.toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json({ message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`, isBlocked: user.isBlocked });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all trips (UserTrips + AiTrips)
exports.getAllTrips = async (req, res) => {
  try {
    const userTrips = await UserTrip.find().populate("user_id", "name email");
    const aiTrips = await AiTrip.find().populate("userId", "name email");
    res.json({ userTrips, aiTrips });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get AI Usage stats
exports.getAIUsageStats = async (req, res) => {
  try {
    const totalAiTrips = await AiTrip.countDocuments();
    const tripsByModel = await AiTrip.aggregate([
      { $group: { _id: "$aiModel", count: { $sum: 1 } } }
    ]);
    const recentGenerations = await AiTrip.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("userId", "name email");

    res.json({ totalAiTrips, tripsByModel, recentGenerations });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Destination Management
exports.addDestination = async (req, res) => {
  try {
    const destination = await Destination.create(req.body);
    res.status(201).json({ message: "Destination added", destination });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAllDestinations = async (req, res) => {
  try {
    const destinations = await Destination.find();
    res.json(destinations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateDestination = async (req, res) => {
  try {
    const destination = await Destination.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!destination) return res.status(404).json({ message: "Destination not found" });
    res.json({ message: "Destination updated", destination });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteDestination = async (req, res) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);
    if (!destination) return res.status(404).json({ message: "Destination not found" });
    res.json({ message: "Destination deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
