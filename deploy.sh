#!/bin/bash

echo "Deploying Controller Shift Report to Firebase..."
echo

echo "Step 1: Installing Cloud Functions dependencies..."
cd functions
npm install
if [ $? -ne 0 ]; then
    echo "Error installing dependencies"
    exit 1
fi

echo
echo "Step 2: Deploying Cloud Functions..."
firebase deploy --only functions
if [ $? -ne 0 ]; then
    echo "Error deploying functions"
    exit 1
fi

cd ..

echo
echo "Step 3: Deploying Firestore rules..."
firebase deploy --only firestore:rules
if [ $? -ne 0 ]; then
    echo "Error deploying Firestore rules"
    exit 1
fi

echo
echo "Step 4: Deploying Firestore indexes..."
firebase deploy --only firestore:indexes
if [ $? -ne 0 ]; then
    echo "Error deploying Firestore indexes"
    exit 1
fi

echo
echo "Step 5: Deploying web app..."
firebase deploy --only hosting
if [ $? -ne 0 ]; then
    echo "Error deploying hosting"
    exit 1
fi

echo
echo "✅ Deployment completed successfully!"
echo
echo "Your app is now available at:"
echo "https://controller-shift-report.firebaseapp.com"
echo
echo "Next steps:"
echo "1. Install the Firebase Trigger Email extension"
echo "2. Configure your email service provider"
echo "3. Test the approval workflow"
echo

