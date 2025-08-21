import cors from "cors";
import express from "express";
import buyRoutes from "./routes/Route.js"; // ES module import

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to the Product Purchase API");
});

// Use routes
app.use("/api/products", buyRoutes);

// Global error handler
app.use((err, req, res, next) => {
    console.error("Global Error Handler:", err);
    res.status(500).json({ error: err.message });
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
