/**
 * Submits form data to a Google Apps Script web app URL.
 * @param data The form data to submit.
 * @returns A promise that resolves to the response from the script.
 */
export async function submitToGoogleSheet(data: any) {
  // Replace with your actual Google Apps Script Web App URL
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxzrglT-v1FWRo97y-4ZNKK5vQobZ2hbF8jpgjcTtcAoaxlIjiq9rw4zZQ-QDCiehiBeQ/exec';

  try {
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors', // Google Apps Script requires no-cors for simple POST
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    // Since we use 'no-cors', we can't read the response body directly,
    // but we can assume success if the fetch doesn't throw.
    return { status: 'success', message: 'Data sent to pipeline' };
  } catch (error) {
    console.error('Error submitting to Google Sheet:', error);
    throw error;
  }
}

/**
 * GOOGLE APPS SCRIPT CODE (Code.gs)
 * 
 * Copy and paste the following code into your Google Apps Script editor:
 * 
 * function doPost(e) {
 *   try {
 *     var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
 *     var data = JSON.parse(e.postData.contents);
 *     
 *     // Define columns: Timestamp, Name, Email, Plan, Project Type, Details
 *     var row = [
 *       new Date(),
 *       data.name || 'N/A',
 *       data.email || 'N/A',
 *       data.plan || 'N/A',
 *       data.projectType || 'N/A',
 *       data.details || 'N/A'
 *     ];
 *     
 *     sheet.appendRow(row);
 *     
 *     return ContentService.createTextOutput(JSON.stringify({ status: 'success' })
 *       .setMimeType(ContentService.MimeType.JSON);
 *       
 *   } catch (error) {
 *     return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: error.toString() }))
 *       .setMimeType(ContentService.MimeType.JSON);
 *   }
 * }
 */
