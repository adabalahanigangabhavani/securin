// src/App.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Rating from 'react-rating-stars-component';
import { 
  Drawer, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  CircularProgress, 
  Typography,
  IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

// Define the base URL of your backend API
const API_URL = 'http://localhost:3000/api';

function App() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // Function to fetch recipes from the backend
  const fetchRecipes = async (currentPage, currentLimit, filters = {}) => {
    setLoading(true);
    try {
      let endpoint = `${API_URL}/recipes`;
      let params = `?page=${currentPage}&limit=${currentLimit}`;

      // If filters are provided, switch to the search endpoint
      if (Object.keys(filters).length > 0) {
        endpoint = `${API_URL}/recipes/search`;
        params = '?';
        for (const key in filters) {
          params += `${key}=${filters[key]}&`;
        }
      }

      const response = await axios.get(endpoint + params);
      
      // The API response structure depends on the endpoint
      if (Object.keys(filters).length === 0) {
        setRecipes(response.data.data);
        setTotal(response.data.total);
      } else {
        setRecipes(response.data.data);
      }

    } catch (error) {
      console.error("Error fetching recipes:", error);
      setRecipes([]);
      setTotal(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRecipes(page, limit);
  }, [page, limit]);

  // Handle table row click to open the detail drawer
  const handleRowClick = (recipe) => {
    setSelectedRecipe(recipe);
  };

  // Handle closing the detail drawer
  const handleDrawerClose = () => {
    setSelectedRecipe(null);
  };

  // --- RENDERING LOGIC ---
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <CircularProgress />
      </div>
    );
  }

  // Fallback if no recipes are found
  if (recipes.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <Typography variant="h5">No recipes found.</Typography>
        <Typography>Please try adjusting your filters or search terms.</Typography>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Recipe List</h1>

      {/* Pagination Controls */}
      <div className="flex items-center space-x-4 mb-4">
        <Typography>Items per page:</Typography>
        <select value={limit} onChange={(e) => {
          setLimit(parseInt(e.target.value));
          setPage(1); // Reset to first page on limit change
        }} className="border p-2 rounded">
          <option value={15}>15</option>
          <option value={30}>30</option>
          <option value={50}>50</option>
        </select>
        <Typography>
          Page {page} of {Math.ceil(total / limit)}
        </Typography>
        <button 
          onClick={() => setPage(page => Math.max(1, page - 1))} 
          disabled={page === 1}
          className="bg-gray-200 px-4 py-2 rounded disabled:opacity-50"
        >
          Previous
        </button>
        <button 
          onClick={() => setPage(page => page + 1)} 
          disabled={page * limit >= total}
          className="bg-gray-200 px-4 py-2 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
      
      {/* Recipe Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Cuisine</TableCell>
              <TableCell>Rating</TableCell>
              <TableCell>Total Time</TableCell>
              <TableCell>Serves</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {recipes.map((recipe) => (
              <TableRow key={recipe._id} onClick={() => handleRowClick(recipe)} style={{ cursor: 'pointer' }}>
                <TableCell>{recipe.title ? recipe.title.substring(0, 50) + '...' : ''}</TableCell>
                <TableCell>{recipe.cuisine}</TableCell>
                <TableCell>
                  {recipe.rating !== null ? (
                    <Rating
                      count={5}
                      value={recipe.rating}
                      edit={false}
                      size={24}
                      activeColor="#ffd700"
                    />
                  ) : 'N/A'}
                </TableCell>
                <TableCell>{recipe.total_time ? `${recipe.total_time} mins` : 'N/A'}</TableCell>
                <TableCell>{recipe.serves}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Detail View Drawer */}
      <Drawer anchor="right" open={!!selectedRecipe} onClose={handleDrawerClose}>
        <div className="p-4 w-[400px] flex flex-col h-full">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">{selectedRecipe?.title} ({selectedRecipe?.cuisine})</h2>
            <IconButton onClick={handleDrawerClose}>
              <CloseIcon />
            </IconButton>
          </div>
          
          <div className="flex-grow overflow-y-auto">
            <Typography variant="body1" className="mb-2">
              <strong>Description:</strong> {selectedRecipe?.description}
            </Typography>

            <div className="mb-4">
              <Typography variant="body1">
                <strong>Total Time:</strong> {selectedRecipe?.total_time} mins
              </Typography>
            </div>

            {/* Nutrients Section */}
            {selectedRecipe?.nutrients && (
              <div className="mt-4">
                <h3 className="text-lg font-semibold mb-2">Nutritional Information</h3>
                <TableContainer component={Paper}>
                  <Table size="small">
                    <TableBody>
                      {Object.keys(selectedRecipe.nutrients).map(key => (
                        <TableRow key={key}>
                          <TableCell>{key}</TableCell>
                          <TableCell>{selectedRecipe.nutrients[key]}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </div>
            )}
          </div>
        </div>
      </Drawer>
    </div>
  );
}

export default App;