#!/bin/bash

echo "============================="
echo " Contacts Manager - API Setup"
echo "============================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
  echo "Error: Node.js is not installed."
  echo "Please install it from https://nodejs.org/"
  exit 1
fi

echo "Node.js version: $(node -v)"
echo "npm version: $(npm -v)"
echo ""

# Check for Firebase service account key
KEY_FILE=$(find . -maxdepth 1 -name "*firebase-adminsdk*" -o -name "serviceAccountKey.json" | head -n 1)

if [ -z "$KEY_FILE" ]; then
  echo "Error: No Firebase service account key found in the project root."
  echo "Please place your service account JSON file (e.g. *firebase-adminsdk*.json)"
  echo "in this directory and run this script again."
  exit 1
fi

echo "Using service account key: $KEY_FILE"

# Update firebase.js config to point to the correct key file
sed -i.bak "s|require(path.join(__dirname, '..', '..', '.*'));|require(path.join(__dirname, '..', '..', '$KEY_FILE'));|" api/config/firebase.js
rm -f api/config/firebase.js.bak

echo "Updated api/config/firebase.js with key file reference."
echo ""

# Install dependencies
echo "Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
  echo "Error: npm install failed."
  exit 1
fi

echo ""
echo "============================="
echo " Setup complete!"
echo "============================="
echo ""
echo "Run the server with:"
echo "  npm start"
echo ""
echo "Then open http://localhost:3000 in your browser."
