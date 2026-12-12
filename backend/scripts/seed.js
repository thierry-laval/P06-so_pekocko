require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Sauce = require('../models/sauce');
const User = require('../models/user');

const demoEmail = 'demo@piquante.test';
const demoPassword = 'Demo1234';

const demoSauces = [
  {
    name: 'Sauce Démo Douce',
    manufacturer: 'So Pekocko',
    description: 'Sauce fictive pour découvrir et tester l’application.',
    mainPepper: 'Piment doux',
    imageUrl: 'http://localhost:3000/images/sauce1_1600791972033.jpg',
    heat: 3
  },
  {
    name: 'Sauce Démo Forte',
    manufacturer: 'So Pekocko',
    description: 'Deuxième sauce fictive pour tester les fiches et les votes.',
    mainPepper: 'Piment fort',
    imageUrl: 'http://localhost:3000/images/sauce2_1600792099258.jpg',
    heat: 8
  }
];

async function seed() {
  await mongoose.connect(process.env.DB_URI);

  const password = await bcrypt.hash(demoPassword, 10);
  const user = await User.findOneAndUpdate(
    { email: demoEmail },
    { $set: { password }, $setOnInsert: { email: demoEmail } },
    { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  const userId = user._id.toString();

  for (const data of demoSauces) {
    await Sauce.findOneAndUpdate(
      { name: data.name, userId },
      {
        $set: {
          ...data,
          likes: 0,
          dislikes: 0,
          usersLiked: [],
          usersDisliked: []
        },
        $setOnInsert: { userId }
      },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }

  console.log(`Demo ready. Login: ${demoEmail} / ${demoPassword}`);
}

seed()
  .catch((error) => {
    console.error('Could not seed the local demo:', error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
