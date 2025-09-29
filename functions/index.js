const {onDocumentCreated} = require('firebase-functions/v2/firestore');
const {onRequest} = require('firebase-functions/v2/https');
const admin = require('firebase-admin');

admin.initializeApp();

const db = admin.firestore();

// HTTPS Cloud Function for approval
exports.approve = onRequest({cors: true}, async (req, res) => {
  // Set CORS headers
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  try {
    const { reportId, token } = req.body;

    if (!reportId || !token) {
      res.status(400).json({ error: 'Missing reportId or token' });
      return;
    }

    // Get the report document directly by ID
    const reportDocRef = db.collection('shiftReports').doc(reportId);
    const reportDocSnap = await reportDocRef.get();

    if (!reportDocSnap.exists) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }

    const reportDoc = reportDocSnap.data();

    // Find the reviewer with the matching token
    const reviewerIndex = reportDoc.reviewers.findIndex(
      reviewer => reviewer.token === token && !reviewer.approved
    );

    if (reviewerIndex === -1) {
      res.status(400).json({ error: 'Invalid or already-used approval token' });
      return;
    }

    // Update the reviewer as approved
    const updatedReviewers = [...reportDoc.reviewers];
    updatedReviewers[reviewerIndex] = {
      ...updatedReviewers[reviewerIndex],
      approved: true,
      approvedAt: new Date(),
      token: '<used>' // Redact the token
    };

    // Check if all reviewers are now approved
    const allApproved = updatedReviewers.every(reviewer => reviewer.approved);
    const newStatus = allApproved ? 'approved' : 'under_review';

    // Update the document
    await reportDocRef.update({
      reviewers: updatedReviewers,
      status: newStatus,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    console.log(`Approval recorded for report ${reportId}, reviewer ${reviewerIndex}`);
    
    // Return success
    res.status(200).json({ 
      success: true, 
      message: 'Approval recorded successfully',
      allApproved: allApproved
    });

  } catch (error) {
    console.error('Error processing approval:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Cloud Function to send approval email when a report is created with status 'pending'
exports.sendApprovalEmail = onDocumentCreated('artifacts/{appId}/users/{userId}/reports/{reportId}', async (event) => {
    const reportData = event.data.data();
    const reportId = event.params.reportId;
    const appId = event.params.appId;
    const userId = event.params.userId;

    // Only send email if status is 'pending'
    if (reportData.status !== 'pending') {
      console.log('Report status is not pending, skipping email');
      return null;
    }

    // Generate a unique approval link
    const approvalUrl = `https://us-central1-controller-shift-report.cloudfunctions.net/approveReport?reportId=${reportId}&appId=${appId}&userId=${userId}`;

    // Create email content
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { background-color: #f0f8ff; padding: 20px; border-radius: 5px; }
          .content { margin: 20px 0; }
          .button { 
            background-color: #28a745; 
            color: white; 
            padding: 12px 24px; 
            text-decoration: none; 
            border-radius: 5px; 
            display: inline-block;
            margin: 10px 0;
          }
          .details { background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Controller Shift Report - Review Required</h1>
        </div>
        <div class="content">
          <p>A new shift report is ready for your review and approval.</p>
          
          <div class="details">
            <h3>Report Details:</h3>
            <p><strong>Date:</strong> ${reportData.reportDate || 'Not specified'}</p>
            <p><strong>Shift:</strong> ${reportData.shiftType || 'Not specified'}</p>
            <p><strong>Controller 1:</strong> ${reportData.controller1 || 'Not specified'}</p>
            <p><strong>Controller 2:</strong> ${reportData.controller2 || 'Not specified'}</p>
            <p><strong>Loading Point:</strong> ${reportData.startingDestination || 'Not specified'}</p>
            <p><strong>Offloading Point:</strong> ${reportData.endingDestination || 'Not specified'}</p>
            <p><strong>Total Loads Dispatched:</strong> ${reportData.totalLoads || '0'}</p>
            <p><strong>Loads Delivered:</strong> ${reportData.loadsDelivered || '0'}</p>
            <p><strong>Pending Deliveries:</strong> ${reportData.pendingDeliveries || '0'}</p>
            <p><strong>Shift Performance:</strong> ${reportData.shiftPerformance || 'Not specified'}</p>
          </div>

          <p>Please review the report and click the button below to approve it:</p>
          <a href="${approvalUrl}" class="button">Approve Report</a>
          
          <p><small>This link will expire in 7 days for security reasons.</small></p>
        </div>
      </body>
      </html>
    `;

    // Create email document for the Trigger Email extension
    const mail = {
      to: [reportData.reviewer1, reportData.reviewer2].filter(email => email && email.trim() !== ''),
      message: {
        subject: `Controller Shift Report - Review Required (${reportData.reportDate || 'Unknown Date'})`,
        html: emailHtml,
      },
      // Store metadata for tracking
      reportId: reportId,
      appId: appId,
      userId: userId,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    try {
      // Add to mail collection (monitored by Trigger Email extension)
      const mailRef = await db.collection('mail').add(mail);
      console.log('Approval email queued:', mailRef.id);
      return mailRef;
    } catch (error) {
      console.error('Error sending approval email:', error);
      throw error;
    }
  });

// HTTP-triggered Cloud Function for approval
exports.approveReport = onRequest(async (req, res) => {
  // Set CORS headers
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  const reportId = req.query.reportId;
  const appId = req.query.appId;
  const userId = req.query.userId;

  if (!reportId || !appId || !userId) {
    res.status(400).send('Missing required parameters: reportId, appId, userId');
    return;
  }

  try {
    // Get the report document
    const reportRef = db.doc(`artifacts/${appId}/users/${userId}/reports/${reportId}`);
    const reportDoc = await reportRef.get();

    if (!reportDoc.exists) {
      res.status(404).send('Report not found');
      return;
    }

    const reportData = reportDoc.data();

    // Check if already approved
    if (reportData.status === 'approved') {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head><title>Report Already Approved</title></head>
        <body style="font-family: Arial, sans-serif; text-align: center; margin: 50px;">
          <h1 style="color: #28a745;">Report Already Approved</h1>
          <p>This report has already been approved.</p>
          <p><strong>Date:</strong> ${reportData.reportDate || 'Unknown'}</p>
          <p><strong>Status:</strong> ${reportData.status}</p>
        </body>
        </html>
      `);
      return;
    }

    // Update status to approved
    await reportRef.update({
      status: 'approved',
      approvedAt: admin.firestore.FieldValue.serverTimestamp(),
      approvedBy: req.ip || 'Unknown'
    });

    // Send confirmation email
    const confirmationHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { background-color: #d4edda; padding: 20px; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 style="color: #155724;">Report Approved Successfully</h1>
        </div>
        <p>The Controller Shift Report has been approved and is now available in the system.</p>
        <p><strong>Report Date:</strong> ${reportData.reportDate || 'Unknown'}</p>
        <p><strong>Approved At:</strong> ${new Date().toLocaleString()}</p>
      </body>
      </html>
    `;

    // Send confirmation email to reviewers
    const confirmationMail = {
      to: [reportData.reviewer1, reportData.reviewer2].filter(email => email && email.trim() !== ''),
      message: {
        subject: `Controller Shift Report Approved - ${reportData.reportDate || 'Unknown Date'}`,
        html: confirmationHtml,
      },
      reportId: reportId,
      appId: appId,
      userId: userId,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    try {
      await db.collection('mail').add(confirmationMail);
    } catch (emailError) {
      console.error('Error sending confirmation email:', emailError);
      // Don't fail the approval if email fails
    }

    // Return success page
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Report Approved</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            text-align: center; 
            margin: 50px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            max-width: 500px;
            margin: 0 auto;
          }
          .success-icon {
            font-size: 48px;
            color: #28a745;
            margin-bottom: 20px;
          }
          .button {
            background-color: #007bff;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 5px;
            display: inline-block;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="success-icon">✓</div>
          <h1 style="color: #28a745;">Report Approved Successfully!</h1>
          <p>The Controller Shift Report has been approved and is now available in the system.</p>
          <p><strong>Report Date:</strong> ${reportData.reportDate || 'Unknown'}</p>
          <p><strong>Approved At:</strong> ${new Date().toLocaleString()}</p>
          <p>Confirmation emails have been sent to the reviewers.</p>
        </div>
      </body>
      </html>
    `);

  } catch (error) {
    console.error('Error approving report:', error);
    res.status(500).send(`
      <!DOCTYPE html>
      <html>
      <head><title>Error</title></head>
      <body style="font-family: Arial, sans-serif; text-align: center; margin: 50px;">
        <h1 style="color: #dc3545;">Error Approving Report</h1>
        <p>An error occurred while approving the report. Please try again later.</p>
        <p>Error: ${error.message}</p>
      </body>
      </html>
    `);
  }
});

// Optional: Function to get report status (for checking approval status)
exports.getReportStatus = onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  
  const reportId = req.query.reportId;
  const appId = req.query.appId;
  const userId = req.query.userId;

  if (!reportId || !appId || !userId) {
    res.status(400).json({ error: 'Missing required parameters' });
    return;
  }

  try {
    const reportRef = db.doc(`artifacts/${appId}/users/${userId}/reports/${reportId}`);
    const reportDoc = await reportRef.get();

    if (!reportDoc.exists) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }

    const reportData = reportDoc.data();
    res.json({
      reportId: reportId,
      status: reportData.status || 'unknown',
      reportDate: reportData.reportDate,
      approvedAt: reportData.approvedAt,
      createdAt: reportData.createdAt
    });

  } catch (error) {
    console.error('Error getting report status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
