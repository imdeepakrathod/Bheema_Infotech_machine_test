import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;


if (!MONGODB_URI) {
  console.error("MONGODB_URI is not set in .env");
  process.exit(1);
}


app.use(cors());
app.use(express.json());


mongoose
  .connect(MONGODB_URI, {
    dbName: "mini_upboost_skill",
  })
  .then(() => {
    console.log("Connected to MongoDB Atlas");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
  });


const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { timestamps: { createdAt: "createdAt" } }
);

const Course = mongoose.model("Course", courseSchema);


app.get("/", (req, res) => {
  res.json({ message: "Mini Upboost Skill API is running" });
});


app.post("/api/courses", async (req, res) => {
  try {
    const { title, description, price } = req.body;
    if (!title || !description || price === undefined) {
      return res
        .status(400)
        .json({ error: "title, description and price are required" });
    }
    const course = await Course.create({ title, description, price });
    res.status(201).json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add course" });
  }
});


app.get("/api/courses", async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});


app.delete("/api/courses/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Course.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.json({ message: "Course deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete course" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});




