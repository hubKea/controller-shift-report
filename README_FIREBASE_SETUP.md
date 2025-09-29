# Firebase Approval Workflow Setup

This document provides step-by-step instructions for setting up the approval workflow for the Controller Shift Report system.

## Prerequisites

1. Firebase project with Firestore enabled
2. Firebase CLI installed (`npm install -g firebase-tools`)
3. Node.js 18+ installed

## Setup Steps

### 1. Install Firebase Trigger Email Extension

1. Go to your Firebase Console
2. Navigate to "Extensions" in the left sidebar
3. Click "Browse all extensions"
4. Search for "Trigger Email" by Firebase
5. Click "Install" and follow the setup wizard
6. Configure the extension with your email service provider (SendGrid, SMTP, etc.)

### 2. Deploy Cloud Functions

1. Navigate to the `functions` directory:
   ```bash
   cd functions
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Login to Firebase (if not already logged in):
   ```bash
   firebase login
   ```

4. Initialize Firebase in your project (if not already done):
   ```bash
   firebase init functions
   ```

5. Deploy the functions:
   ```bash
   firebase deploy --only functions
   ```

### 3. Update Firebase Configuration

Update your `index.html` file with your actual Firebase configuration:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};
```

### 4. Update Cloud Function URLs

After deploying the functions, update the approval URL in `functions/index.js`:

```javascript
const approvalUrl = `https://us-central1-${process.env.GCLOUD_PROJECT}.cloudfunctions.net/approveReport?reportId=${reportId}&appId=${appId}&userId=${userId}`;
```

Replace `us-central1` with your actual region if different.

## How It Works

### 1. Report Submission
- User fills out the Controller Shift Report form
- Clicks "Send for Review" button
- Report is saved to Firestore with `status: 'pending'`

### 2. Email Notification
- Cloud Function `sendApprovalEmail` is triggered when a report with status 'pending' is created
- Email is sent to reviewers (controller1 and controller2) with report details
- Email contains an "Approve" button with a unique link

### 3. Report Approval
- Reviewer clicks the "Approve" button in the email
- Cloud Function `approveReport` is triggered
- Report status is updated to 'approved' in Firestore
- Confirmation email is sent to reviewers

### 4. Status Tracking
- Reports list shows current status (draft, pending, approved)
- Status is color-coded: green for approved, yellow for pending, gray for draft

## Firestore Structure

```
artifacts/
  {appId}/
    users/
      {userId}/
        reports/
          {reportId}/
            - reportData
            - status: 'draft' | 'pending' | 'approved'
            - createdAt: timestamp
            - updatedAt: timestamp
            - approvedAt: timestamp (when approved)
            - approvedBy: string (IP address)

mail/ (managed by Trigger Email extension)
  {mailId}/
    - to: [email addresses]
    - message: {subject, html}
    - reportId: string
    - createdAt: timestamp
```

## Testing

1. Fill out a report form
2. Click "Send for Review"
3. Check your email for the approval notification
4. Click the "Approve" button in the email
5. Verify the report status changes to "approved" in the web interface

## Troubleshooting

### Common Issues

1. **Email not sending**: Check Trigger Email extension configuration
2. **Functions not deploying**: Ensure Firebase CLI is logged in and project is selected
3. **CORS errors**: Functions include CORS headers, but check browser console for specific errors
4. **Permission denied**: Ensure Firestore security rules allow read/write access

### Security Rules

Add these Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/{appId}/users/{userId}/reports/{reportId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /mail/{mailId} {
      allow read, write: if false; // Only Cloud Functions can access
    }
  }
}
```

## Customization

### Email Templates
Modify the email HTML in `functions/index.js` to match your organization's branding.

### Approval Logic
Add additional validation or approval steps in the `approveReport` function.

### Notifications
Add Slack, Teams, or other notification methods by modifying the Cloud Functions.

## Support

For issues or questions:
1. Check Firebase Console logs for Cloud Function errors
2. Verify Firestore security rules
3. Test email delivery with Trigger Email extension logs
4. Check browser console for client-side errors
