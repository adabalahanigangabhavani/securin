// parseData.js
const fs = require('fs');

const fileName = 'US_recipes.json';

try {
  // 1. Read the JSON file content as a raw string.
  const jsonData = fs.readFileSync(fileName, 'utf8');

  // 2. Use a more general regular expression to replace 'NaN' with 'null'.
  const cleanedData = jsonData.replace(/NaN/g, "null");

  // 3. Now, parse the cleaned JSON string. This will result in a JavaScript object.
  const data = JSON.parse(cleanedData);

  // 4. Convert the object values into an array of recipes.
  // This is the correct way to get a list of recipes from the object structure.
  const recipes = Object.values(data);
  
  // 5. Now that 'recipes' is an array, you can use .forEach() to iterate and clean.
  // Although we replaced 'NaN' already, it's good practice to re-check the types.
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
  // Log a sample to verify it's now an array
  console.log('Sample of cleaned data:');
  console.log(recipes.slice(0, 2));

} catch (err) {
  console.error('An error occurred:', err);
}