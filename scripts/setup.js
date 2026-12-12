const fs = require('node:fs');
const path = require('node:path');

const backendDirectory = path.resolve(__dirname, '../backend');
const envPath = path.join(backendDirectory, '.env');
const examplePath = path.join(backendDirectory, '.env.example');

if (fs.existsSync(envPath)) {
  console.log('backend/.env already exists; keeping your current settings.');
} else {
  fs.copyFileSync(examplePath, envPath);
  console.log('Created backend/.env from backend/.env.example.');
}
