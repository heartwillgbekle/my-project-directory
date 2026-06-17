const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Adopt-a-Pet API is running' });
});

app.get('/hello-world', (req, res) => {
  res.send('Hello, World!');
});

app.get('/hello-pet', (req, res) => {
  res.send('Hello, Pet!');
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
