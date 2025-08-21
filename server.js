// server.js
const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors'); // Import the CORS middleware

const app = express();
const port = 3000;

// Enable CORS for all routes. This is crucial for the React frontend to connect.
app.use(cors());

// MongoDB connection string and database name
const uri = 'mongodb://localhost:27017';
const dbName = 'recipes_db';
const client = new MongoClient(uri);

// Connect to MongoDB once when the server starts
async function connectToDatabase() {
  try {
    await client.connect();
    console.log("Connected to MongoDB for API.");
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err);
    process.exit(1);
  }
}

connectToDatabase();

// Define the API Endpoints

// Endpoint 1: Get All Recipes (Paginated and Sorted)
// URL: /api/recipes
app.get('/api/recipes', async (req, res) => {
  const collection = client.db(dbName).collection('recipes');

  // Parse query parameters with default values
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  try {
    // Count the total number of documents
    const total = await collection.countDocuments();
    
    // Fetch recipes, sorted by rating in descending order
    const recipes = await collection.find({})
      .sort({ rating: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    res.json({
      page,
      limit,
      total,
      data: recipes
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Endpoint 2: Search Recipes
// URL: /api/recipes/search
app.get('/api/recipes/search', async (req, res) => {
  const collection = client.db(dbName).collection('recipes');
  const { calories, title, cuisine, total_time, rating } = req.query;

  let query = {};

  // Build the search query based on URL parameters
  if (title) {
    // Case-insensitive partial match using a regular expression
    query.title = { $regex: title, $options: 'i' };
  }
  if (cuisine) {
    // Exact match
    query.cuisine = cuisine;
  }
  if (total_time) {
    // Handle numeric filters like 'lte' (less than or equal to)
    const timeValue = parseInt(total_time);
    if (!isNaN(timeValue)) {
      query.total_time = { $lte: timeValue };
    }
  }
  if (rating) {
    // Handle numeric filters like 'gte' (greater than or equal to)
    const ratingValue = parseFloat(rating);
    if (!isNaN(ratingValue)) {
      query.rating = { $gte: ratingValue };
    }
  }
  
  // Note: The calories filter from the document example is complex.
  // A simple implementation could be to search for a partial match
  // in the nutrients object's calories value.
  if (calories) {
    // Assuming a simple partial string match for the nutrients.calories field
    // from the data as it's not a standard numeric field.
    query['nutrients.calories'] = { $regex: calories, $options: 'i' };
  }

  try {
    // Find recipes that match the constructed query
    const recipes = await collection.find(query).toArray();
    res.json({ data: recipes });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});