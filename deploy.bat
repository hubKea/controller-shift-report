@echo off
echo Deploying Controller Shift Report to Firebase...
echo.

echo Step 1: Installing Cloud Functions dependencies...
cd functions
call npm install
if %errorlevel% neq 0 (
    echo Error installing dependencies
    pause
    exit /b 1
)

echo.
echo Step 2: Deploying Cloud Functions...
call firebase deploy --only functions
if %errorlevel% neq 0 (
    echo Error deploying functions
    pause
    exit /b 1
)

cd ..

echo.
echo Step 3: Deploying Firestore rules...
call firebase deploy --only firestore:rules
if %errorlevel% neq 0 (
    echo Error deploying Firestore rules
    pause
    exit /b 1
)

echo.
echo Step 4: Deploying Firestore indexes...
call firebase deploy --only firestore:indexes
if %errorlevel% neq 0 (
    echo Error deploying Firestore indexes
    pause
    exit /b 1
)

echo.
echo Step 5: Deploying web app...
call firebase deploy --only hosting
if %errorlevel% neq 0 (
    echo Error deploying hosting
    pause
    exit /b 1
)

echo.
echo ✅ Deployment completed successfully!
echo.
echo Your app is now available at:
echo https://controller-shift-report.firebaseapp.com
echo.
echo Next steps:
echo 1. Install the Firebase Trigger Email extension
echo 2. Configure your email service provider
echo 3. Test the approval workflow
echo.
pause

