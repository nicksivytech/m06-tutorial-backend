const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

let memoryItems = [{ name: 'Sample Item from Server' }];
let isConnected = false;

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tutorialDB';

// Connect to MongoDB in the background without blocking server startup
mongoose.connect(MONGO_URI)
  .then(() => {
    isConnected = true;
    console.log('Connected to MongoDB');
  })
  .catch(err => {
    console.log('Running with in-memory storage (MongoDB offline):', err.message);
  });

const ItemSchema = new mongoose.Schema({ name: String });
const Item = mongoose.model('Item', ItemSchema);

// Root route so visiting the URL directly shows a friendly message
app.get('/', (req, res) => {
  res.send('Module 6 Tutorial Backend is running successfully!');
});

app.get('/api/items', async (req, res) => {
  try {
    if (isConnected) {
      const items = await Item.find();
      return res.json(items);
    }
    res.json(memoryItems);
  } catch (err) {
    res.json(memoryItems);
  }
});

app.post('/api/items', async (req, res) => {
  try {
    const itemName = req.body.name;
    if (!itemName) return res.status(400).json({ error: 'Name is required' });

    if (isConnected) {
      const newItem = new Item({ name: itemName });
      await newItem.save();
      return res.json(newItem);
    }
    
    const newItem = { name: itemName };
    memoryItems.push(newItem);
    res.json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CRITICAL FOR RENDER: Bind immediately to '0.0.0.0' and process.env.PORT
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});