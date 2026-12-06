import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

import User from "./models/User.js";
import Post from "./models/Post.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// =====================================
// MONGODB CONNECTION
// =====================================

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error.message);
  });

// =====================================
// JWT AUTHENTICATION MIDDLEWARE
// =====================================

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  const token =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

  if (!token) {
    return res.status(401).json({
      message: "Access denied. Token required.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      message: "Invalid or expired token",
    });
  }
};

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {
  res.send("Blog API is running!");
});

// =====================================
// SIGNUP API
// =====================================

app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const user = new User({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    await user.save();

    res.status(201).json({
      message: "Signup successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    res.status(400).json({
      message: error.message,
    });
  }
});

// =====================================
// LOGIN API
// =====================================

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "JWT_SECRET is not configured",
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// =====================================
// PROFILE API
// =====================================

app.get("/api/auth/profile", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// =====================================
// GET ALL POSTS
// SERVER-SIDE SEARCH, FILTER & PAGINATION
// =====================================

app.get("/api/posts", async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();
    const category = String(req.query.category || "").trim();

    const page = Math.max(1, parseInt(req.query.page) || 1);

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit) || 5)
    );

    // Build MongoDB filter
    const filter = {};

    // SEARCH ACROSS MULTIPLE FIELDS
    if (search.length > 0) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const searchRegex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { title: searchRegex },
        { category: searchRegex },
        { author: searchRegex },
        { description: searchRegex },
        { content: searchRegex },
      ];
    }

    // CATEGORY FILTER
    if (category.length > 0) {
      filter.category = category;
    }

    // COUNT MATCHING POSTS
    const totalPosts = await Post.countDocuments(filter);

    // CALCULATE PAGINATION
    const totalPages = Math.ceil(totalPosts / limit);

    const skip = (page - 1) * limit;

    // FETCH MATCHING POSTS
    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // DEBUGGING OUTPUT
    console.log("Search Query:", search);
    console.log("Category:", category);
    console.log("Matching Posts:", totalPosts);

    // SEND RESPONSE
    res.status(200).json({
      posts,
      currentPage: page,
      totalPages,
      totalPosts,
      postsPerPage: limit,
    });

  } catch (error) {
    console.error("GET POSTS ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch articles",
      error: error.message,
    });
  }
});

// =====================================
// GET SINGLE POST
// =====================================

app.get("/api/posts/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    res.json(post);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// =====================================
// CREATE POST
// =====================================

app.post("/api/posts", authenticateToken, async (req, res) => {
  try {
    const {
      title,
      category,
      date,
      image,
      description,
      content,
    } = req.body;

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const post = new Post({
      title,
      category,
      author: user.name,
      date,
      image,
      description,
      content,
    });

    const savedPost = await post.save();

    res.status(201).json(savedPost);

  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// =====================================
// UPDATE POST
// =====================================

app.put("/api/posts/:id", authenticateToken, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const allowedFields = [
      "title",
      "category",
      "date",
      "image",
      "description",
      "content",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedPost) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    res.json(updatedPost);

  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// =====================================
// DELETE POST
// =====================================

app.delete("/api/posts/:id", authenticateToken, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const deletedPost = await Post.findByIdAndDelete(req.params.id);

    if (!deletedPost) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    res.json({
      message: "Post deleted successfully",
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});