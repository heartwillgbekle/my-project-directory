const express = require('express');
const { randomUUID } = require('node:crypto');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

let pets = [
  {
    id: '8a1f3c20-1d2e-4a4b-9b51-1a2b3c4d5e6f',
    name: 'Biscuit',
    species: 'dog',
    breed: 'Labrador mix',
    age: 3,
    sex: 'female',
    size: 'medium',
    description: 'Loves long walks, peanut butter, and napping in sunny spots.',
    imageUrl: 'https://example.com/pets/biscuit.jpg',
  },
  {
    id: 'b7c9d4e1-2f3a-4b5c-8d6e-7f8a9b0c1d2e',
    name: 'Miso',
    species: 'cat',
    breed: '',
    age: 1,
    sex: 'male',
    size: 'small',
    description: 'A shy tabby who warms up fast once he trusts you. Loves window perches.',
    imageUrl: 'https://example.com/pets/miso.jpg',
  },
  {
    id: 'c3e5f7a9-4b6d-4c8e-9a1b-2c3d4e5f6a7b',
    name: 'Pepper',
    species: 'rabbit',
    breed: 'Holland Lop',
    age: 2,
    sex: 'female',
    size: 'small',
    description: 'Curious, gentle, and litter-trained. Looking for a quiet home.',
    imageUrl: 'https://example.com/pets/pepper.jpg',
  },
];

app.get('/', (req, res) => {
  res.json({ message: 'Adopt-a-Pet API is running' });
});

app.get('/pets', (req, res) => {
  res.json({
    pets,
    total: pets.length,
    limit: pets.length,
    offset: 0,
  });
});

app.get('/pets/:petId', (req, res) => {
  const { petId } = req.params;
  const pet = pets.find(pet => pet.id === petId);

  if (pet) {
    res.json({ pet });
  } else {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: `No pet found with id '${petId}'`,
      },
    });
  }
});

app.get('/hello-world', (req, res) => {
  res.send('Hello, World!');
});

app.get('/hello-pet', (req, res) => {
  res.send('Hello, Pet!');
});

app.post('/pets', (req, res) => {
  const {
    name,
    species,
    breed = '',
    age,
    sex,
    size,
    description = '',
    imageUrl = '',
  } = req.body;

  const newPet = {
    id: randomUUID(),
    name,
    species,
    breed,
    age,
    sex,
    size,
    description,
    imageUrl,
  };

  pets.push(newPet);
  res.status(201).location(`/pets/${newPet.id}`).json({ pet: newPet });
});

app.put('/pets/:petId', (req, res) => {
  const { petId } = req.params;
  const petIndex = pets.findIndex(pet => pet.id === petId);

  if (petIndex === -1) {
    return res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: `No pet found with id '${petId}'`,
      },
    });
  }

  const writableFields = ['name', 'species', 'breed', 'age', 'sex', 'size', 'description', 'imageUrl'];
  const updates = {};
  for (const field of writableFields) {
    if (field in req.body) {
      updates[field] = req.body[field];
    }
  }

  pets[petIndex] = { ...pets[petIndex], ...updates };
  res.json({ pet: pets[petIndex] });
});

app.delete('/pets/:petId', (req, res) => {
  const { petId } = req.params;
  const initialLength = pets.length;
  pets = pets.filter(pet => pet.id !== petId);

  if (pets.length < initialLength) {
    res.status(204).send();
  } else {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: `No pet found with id '${petId}'`,
      },
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
