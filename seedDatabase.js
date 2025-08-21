// seedDatabase.js
// Import the necessary modules.
const fs = require('fs');
const { MongoClient } = require('mongodb');

// Define the name of the JSON file you want to read.
const fileName = 'US_recipes.json';

// Declare a variable to hold the cleaned recipe data.
let recipes = [];

try {
  // ----------------------------------------------------
  // START: Step 1 - Parsing and Cleaning
  // ----------------------------------------------------
  // Read the JSON file content as a raw string.
  const jsonData = fs.readFileSync(fileName, 'utf8');

  // Use a regular expression to replace 'NaN' with 'null'.
  const cleanedData = jsonData.replace(/NaN/g, "null");

  // Parse the cleaned JSON string into a JavaScript object.
  const data = JSON.parse(cleanedData);

  // Convert the object values into a clean array of recipes.
  recipes = Object.values(data);
  
  // Re-check and ensure all numeric fields are of the correct type or null.
  recipes.forEach(recipe => {
      if (typeof recipe.rating !== 'number' && recipe.rating !== null) {
          recipe.rating = null;
      }
      if (typeof recipe.prep_time !== 'number' && recipe.prep_time !== null) {
          recipe.prep_time = null;
      }
      if (typeof recipe.cook_time !== 'number' && recipe.cook_time !== null) {
          recipe.cook_time = null;
      }
      if (typeof recipe.total_time !== 'number' && recipe.total_time !== null) {
          recipe.total_time = null;
      }
  });

  console.log('JSON data parsed and cleaned successfully.');
  // ----------------------------------------------------
  // END: Step 1
  // ----------------------------------------------------

} catch (err) {
  // Catch any errors that occur during the file reading or parsing.
  console.error('An error occurred during parsing:', err);
  // Exit the process if parsing fails, as we cannot proceed without data.
  process.exit(1); 
}

// ----------------------------------------------------
// START: Step 2 - Database Seeding
// ----------------------------------------------------
// MongoDB connection string and database name.
const uri = 'mongodb://localhost:27017';
const dbName = 'recipes_db';
const client = new MongoClient(uri);

async function seedDatabase() {
  try {
    // Connect to the MongoDB server.
    await client.connect();
    console.log("Connected to MongoDB successfully.");

    const db = client.db(dbName);
    const collection = db.collection('recipes');

    // Clear the collection first to avoid duplicates on re-run.
    await collection.deleteMany({});
    console.log("Existing data cleared from the collection.");

    // Insert the cleaned data from our 'recipes' array.
    const result = await collection.insertMany(recipes);
    console.log(`Successfully inserted ${result.insertedCount} documents into the collection.`);

  } catch (err) {
    console.error("Error inserting data into the database:", err);
  } finally {
    // Close the connection.
    await client.close();
    console.log("MongoDB connection closed.");
  }
}

// Only run the database seeding function if the recipes array is not empty.
if (recipes.length > 0) {
  seedDatabase();
} else {
  console.log("No recipes to insert. Please check the parsing step.");
}
// ----------------------------------------------------
// END: Step 2
// ----------------------------------------------------