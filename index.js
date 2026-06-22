const express = require('express');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const SPECIES = new Set(['dog', 'cat', 'rabbit', 'bird', 'other']);
const SEXES = new Set(['male', 'female', 'unknown']);
const SIZES = new Set(['small', 'medium', 'large']);
const WRITABLE = ['name', 'species', 'breed', 'age', 'sex', 'size', 'description', 'imageUrl'];

function validateField(field, value) {
  switch (field) {
    case 'name': {
      if (typeof value !== 'string') return 'must be a string';
      const trimmed = value.trim();
      if (trimmed.length === 0) return 'must not be empty';
      if (trimmed.length > 60) return 'must be 60 characters or fewer';
      return null;
    }
    case 'species':
      if (typeof value !== 'string') return 'must be a string';
      if (!SPECIES.has(value)) return `must be one of: ${[...SPECIES].join(', ')}`;
      return null;
    case 'sex':
      if (typeof value !== 'string') return 'must be a string';
      if (!SEXES.has(value)) return `must be one of: ${[...SEXES].join(', ')}`;
      return null;
    case 'size':
      if (typeof value !== 'string') return 'must be a string';
      if (!SIZES.has(value)) return `must be one of: ${[...SIZES].join(', ')}`;
      return null;
    case 'age':
      if (!Number.isInteger(value)) return 'must be an integer';
      if (value < 0 || value > 30) return 'must be between 0 and 30';
      return null;
    case 'breed':
    case 'description':
    case 'imageUrl': {
      if (value === null || value === '') return null;
      if (typeof value !== 'string') return 'must be a string';
      const max = field === 'description' ? 1000 : 60;
      if (value.length > max) return `must be ${max} characters or fewer`;
      if (field === 'imageUrl' && !/^https?:\/\//.test(value)) return 'must be an http(s) URL';
      return null;
    }
    default:
      return null;
  }
}

app.get('/', (req, res) => {
  res.json({ message: 'Adopt-a-Pet API is running' });
});

app.get('/hello-world', (req, res) => {
  res.send('Hello, World!');
});

app.get('/hello-pet', (req, res) => {
  res.send('Hello, Pet!');
});

app.get('/pets', async (req, res) => {
  const pets = await prisma.pet.findMany();
  res.json({
    pets,
    total: pets.length,
    limit: pets.length,
    offset: 0,
  });
});

app.get('/pets/:petId', async (req, res) => {
  const { petId } = req.params;
  const pet = await prisma.pet.findUnique({ where: { id: petId } });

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

app.post('/pets', async (req, res) => {
  const body = req.body ?? {};
  const required = ['name', 'species', 'age', 'sex', 'size'];
  const missing = {};
  for (const field of required) {
    if (!(field in body)) {
      missing[field] = 'is required';
    }
  }
  if (Object.keys(missing).length > 0) {
    return res.status(400).json({
      error: {
        code: 'MISSING_REQUIRED_FIELD',
        message: `Missing required field(s): ${Object.keys(missing).join(', ')}`,
        fields: missing,
      },
    });
  }

  const invalid = {};
  for (const field of WRITABLE) {
    if (field in body) {
      const err = validateField(field, body[field]);
      if (err) invalid[field] = err;
    }
  }
  if (Object.keys(invalid).length > 0) {
    return res.status(422).json({
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Request body is invalid',
        fields: invalid,
      },
    });
  }

  const { name, species, breed, age, sex, size, description, imageUrl } = body;
  const newPet = await prisma.pet.create({
    data: { name: name.trim(), species, breed, age, sex, size, description, imageUrl },
  });

  res.status(201).location(`/pets/${newPet.id}`).json({ pet: newPet });
});

app.put('/pets/:petId', async (req, res) => {
  const { petId } = req.params;
  const body = req.body ?? {};

  const updates = {};
  for (const field of WRITABLE) {
    if (field in body) {
      updates[field] = body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      error: {
        code: 'EMPTY_UPDATE',
        message: 'Request body must include at least one writable field',
      },
    });
  }

  const invalid = {};
  for (const [field, value] of Object.entries(updates)) {
    const err = validateField(field, value);
    if (err) invalid[field] = err;
  }
  if (Object.keys(invalid).length > 0) {
    return res.status(422).json({
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Request body is invalid',
        fields: invalid,
      },
    });
  }

  if (typeof updates.name === 'string') updates.name = updates.name.trim();

  try {
    const pet = await prisma.pet.update({
      where: { id: petId },
      data: updates,
    });
    res.json({ pet });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: `No pet found with id '${petId}'`,
        },
      });
    }
    throw err;
  }
});

app.delete('/pets/:petId', async (req, res) => {
  const { petId } = req.params;

  try {
    await prisma.pet.delete({ where: { id: petId } });
    res.status(204).send();
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: `No pet found with id '${petId}'`,
        },
      });
    }
    throw err;
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
