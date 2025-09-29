# Controller Shift Report - WhatsApp Approval Workflow

A single-page shift report application with WhatsApp-based approval workflow (no email dependency).

## Features

- **Shift Report Creation**: Fill out comprehensive shift reports with all required details
- **WhatsApp Approval Flow**: Generate approval links to share manually via WhatsApp
- **Real-time Status Updates**: Monitor approval status in real-time
- **PDF Generation**: Generate PDF reports only after approval
- **Secure Token System**: Each approval link uses a unique, single-use token

## Architecture

### Collections

**`/shiftReports/{reportId}`**
```javascript
{
  status: 'draft' | 'under_review' | 'approved' | 'rejected',
  reportData: { /* form fields */ },
  authorUid: 'user-id',
  reviewers: [
    { 
      name: 'Reviewer Name', 
      email: 'email@domain.com',
      token: 'secure-32-byte-hex', 
      approved: false, 
      approvedAt: null 
    }
  ],
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Cloud Functions

- **`/approve`**: HTTPS endpoint that validates tokens and marks reviewers as approved

### Security

- Firestore rules prevent clients from directly modifying `status` or `reviewers` fields
- Approval tokens are cryptographically secure and single-use
- Only the Cloud Function can update approval status

## Workflow

1. **Create Report**: Fill out the shift report form
2. **Send for Review**: Click "Send for Review" to generate approval links
3. **Share Links**: Copy and share approval links via WhatsApp with reviewers
4. **Approve**: Reviewers click links to approve the report
5. **Generate PDF**: Once all reviewers approve, PDF generation is enabled

## Setup & Deployment

### Prerequisites

- Node.js 18+ installed
- Firebase CLI installed (`npm install -g firebase-tools`)
- Firebase project with Firestore and Hosting enabled
- Blaze plan (for Cloud Functions)

### Installation

```bash
# 1) Install dependencies
npm install
npm install --prefix functions

# 2) Login to Firebase
firebase login

# 3) Set your Firebase project
firebase use your-project-id
```

### Deployment

```bash
# Deploy everything at once
firebase deploy

# Or deploy individually:

# 1) Deploy Cloud Functions
firebase deploy --only functions

# 2) Deploy Firestore Rules
firebase deploy --only firestore:rules

# 3) Deploy Hosting
firebase deploy --only hosting
```

### Test Flow

1. Open the deployed app: `https://your-project.web.app`
2. Login with an authorized email
3. Fill out a shift report
4. Click "Send for Review" → modal shows approval links
5. Open approval links in different browsers/devices (simulate reviewers)
6. Each approval should show success page
7. Back in the main app, status should update to "Approved"
8. "Generate PDF" button should become enabled

## Configuration

### Email Addresses

Update the allowed emails in `public/index.html`:

```javascript
const allowedEmails = [
  'keamogetswe@thinkersafrika.co.za',
  'sipho@thinkersafrika.co.za',
  // ... add more emails
];
```

### Reviewers

Update reviewer options in the form:

```html
<select id="reviewer1" class="p-2 border rounded" required>
  <option value="">Select Primary Reviewer</option>
  <option value="email@domain.com">Reviewer Name</option>
  <!-- ... add more reviewers -->
</select>
```

## Development

### Local Testing

```bash
# Start Firebase emulators
firebase emulators:start

# The app will be available at:
# - Hosting: http://localhost:5000
# - Functions: http://localhost:5001
# - Firestore: http://localhost:8080
```

### File Structure

```
Controller_Shift/
├── public/
│   ├── index.html          # Main application
│   ├── approve.html        # Approval page
│   └── ThinkersAfrica_Logo.jpeg
├── functions/
│   ├── index.js           # Cloud Functions
│   └── package.json
├── firestore.rules        # Database security rules
├── firebase.json          # Firebase configuration
└── README.md
```

## Troubleshooting

### Common Issues

1. **"Invalid or already-used approval link"**
   - Each token can only be used once
   - Generate new approval links if needed

2. **"This report must be approved before generating PDF"**
   - Ensure all reviewers have approved the report
   - Check report status in the UI

3. **"Permission denied" in Firestore**
   - Ensure Firestore rules are deployed
   - Check user authentication status

### Logs

Check Cloud Function logs:
```bash
firebase functions:log
```

View Firestore activity in Firebase Console:
`https://console.firebase.google.com/project/your-project/firestore`

## Support

For technical issues, check:
- Firebase Console for error logs
- Browser developer console for client-side errors
- Cloud Function logs for server-side issues
