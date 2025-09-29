# Setting up Manager Role for Vincent

## Step 1: Create the Users Collection in Firestore

1. Go to the Firebase Console: https://console.firebase.google.com/project/controller-shift-report/firestore
2. Click "Start collection"
3. Collection ID: `users`
4. Document ID: `8Ql3t55HmiQ38pVTPScKwdIuV3B2` (Vincent's User UID)
5. Add the following fields:
   - Field: `role`, Type: `string`, Value: `manager`
   - Field: `email`, Type: `string`, Value: `vincent@thinkersafrika.co.za`
   - Field: `createdAt`, Type: `timestamp`, Value: `now`

## Step 2: Verify the Setup

The document should look like this:
```
Collection: users
Document ID: 8Ql3t55HmiQ38pVTPScKwdIuV3B2
Fields:
  - role: "manager"
  - email: "vincent@thinkersafrika.co.za"
  - createdAt: [timestamp]
```

## Step 3: Test the Role

After implementing the code changes, Vincent should be able to see all reports from all users when he logs in.
