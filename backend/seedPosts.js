import mongoose from "mongoose";
import dotenv from "dotenv";
import Post from "./models/Post.js";

dotenv.config();

const samplePosts = [
  {
    title: "Python Programming for Beginners",
    category: "Programming",
    author: "Khairunnisa",
    date: "2026-12-06",
    description: "Learn the fundamentals of Python programming.",
    content: "Python is a popular programming language used in web development, automation, data science and artificial intelligence."
  },
  {
    title: "Java Development Guide",
    category: "Programming",
    author: "Khairunnisa",
    date: "2026-12-06",
    description: "Explore Java programming and its features.",
    content: "Java is an object-oriented programming language used to develop web applications, desktop software and enterprise applications."
  },
  {
    title: "Introduction to Artificial Intelligence",
    category: "Artificial Intelligence",
    author: "Khairunnisa",
    date: "2026-12-06",
    description: "Understand the fundamentals of AI.",
    content: "Artificial Intelligence enables machines to perform tasks that normally require human intelligence, such as learning and problem-solving."
  },
  {
    title: "Machine Learning Basics",
    category: "Technology",
    author: "Khairunnisa",
    date: "2026-12-06",
    description: "Discover how machine learning works.",
    content: "Machine Learning is a branch of AI that allows computers to learn from data and make predictions using examples and algorithms."
  },
  {
    title: "HTML and CSS Complete Guide",
    category: "Web Development",
    author: "Khairunnisa",
    date: "2026-12-06",
    description: "Learn to build beautiful websites.",
    content: "HTML provides the structure of a website, while CSS controls its design, colors, layouts and responsiveness."
  },
  {
    title: "React for Beginners",
    category: "Web Development",
    author: "Khairunnisa",
    date: "2026-12-06",
    description: "Start building modern user interfaces with React.",
    content: "React is a JavaScript library used to build interactive user interfaces using reusable components and state management."
  },
  {
    title: "Introduction to MongoDB",
    category: "Database",
    author: "Khairunnisa",
    date: "2026-12-06",
    description: "Understand NoSQL database concepts.",
    content: "MongoDB is a NoSQL database that stores information in flexible document-based structures called collections."
  },
  {
    title: "Cloud Computing Explained",
    category: "Technology",
    author: "Khairunnisa",
    date: "2026-12-06",
    description: "Explore cloud computing and its benefits.",
    content: "Cloud computing provides computing resources such as storage, servers and databases over the internet."
  }
];

async function seedPosts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");

    for (const post of samplePosts) {
      const exists = await Post.findOne({ title: post.title });

      if (!exists) {
        await Post.create(post);
        console.log("Added:", post.title);
      } else {
        console.log("Already exists:", post.title);
      }
    }

    const total = await Post.countDocuments();

    console.log("--------------------------------");
    console.log("Total articles in database:", total);
    console.log("Article insertion completed!");

  } catch (error) {
    console.error("Insertion failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
}

seedPosts();