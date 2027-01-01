import { QUESTIONS } from '../data/zodiacData';

export async function createGoogleFormSurvey(accessToken?: string): Promise<{
  formId?: string;
  responderUri?: string;
  editUri?: string;
  error?: string;
}> {
  if (!accessToken) {
    return {
      error: 'Google OAuth token required to create Google Form directly.',
    };
  }

  try {
    // 1. Create blank form
    const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        info: {
          title: 'Peer Personality & Zodiac Evaluation Survey',
          documentTitle: 'Zodiac Peer Evaluation Study 36-Trait Survey',
        },
      }),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      throw new Error(`Google Forms API error: ${createRes.status} ${errText}`);
    }

    const createdForm = await createRes.json();
    const formId = createdForm.formId;

    // 2. Batch update to add metadata questions + 36 trait questions
    const requests = [
      {
        createItem: {
          item: {
            title: 'Subject Unique ID or Name',
            description: 'The unique identifier or name of the person being evaluated.',
            questionItem: {
              question: {
                required: true,
                textQuestion: { paragraph: false },
              },
            },
          },
          location: { index: 0 },
        },
      },
      {
        createItem: {
          item: {
            title: "Subject's Birthday",
            description: 'Used to calculate Zodiac profile and chance-adjusted correlation.',
            questionItem: {
              question: {
                required: true,
                dateQuestion: { includeYear: true },
              },
            },
          },
          location: { index: 1 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Your Relationship to Subject',
            questionItem: {
              question: {
                required: true,
                choiceQuestion: {
                  type: 'RADIO',
                  options: [
                    { value: 'Close Friend' },
                    { value: 'Family Member' },
                    { value: 'Coworker / Peer' },
                    { value: 'Partner / Spouse' },
                    { value: 'Acquaintance' },
                  ],
                },
              },
            },
          },
          location: { index: 2 },
        },
      },
      ...QUESTIONS.map((q, idx) => ({
        createItem: {
          item: {
            title: `Q${q.id}: ${q.title}`,
            questionItem: {
              question: {
                required: false,
                choiceQuestion: {
                  type: 'RADIO',
                  options: [
                    { value: q.optionA },
                    { value: q.optionB },
                    { value: 'Not Sure / Neutral' },
                  ],
                },
              },
            },
          },
          location: { index: 3 + idx },
        },
      })),
    ];

    const updateRes = await fetch(`https://forms.googleapis.com/v1/forms/${formId}:batchUpdate`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests,
      }),
    });

    if (!updateRes.ok) {
      const errText = await updateRes.text();
      console.warn('Batch update failed:', errText);
    }

    return {
      formId,
      responderUri: createdForm.responderUri,
      editUri: `https://docs.google.com/forms/d/${formId}/edit`,
    };
  } catch (err: any) {
    return {
      error: err.message || 'Failed to communicate with Google Forms API',
    };
  }
}

export const GOOGLE_APPS_SCRIPT_SNIPPET = `/**
 * Google Apps Script for Zodiac Peer Evaluation Study
 * Paste this into Google Sheets (Extensions > Apps Script) linked to your Google Form.
 */

function onFormSubmit(e) {
  var responses = e.values; // Form row values
  var subjectId = responses[1]; // Subject ID
  var birthDate = new Date(responses[2]); // Subject Birthday
  var sign = calculateZodiacSign(birthDate.getMonth() + 1, birthDate.getDate());
  
  var archetypeMap = getZodiacArchetypes();
  var expectedVector = archetypeMap[sign];
  
  var matches = 0;
  var evaluated = 0;
  
  // 36 Trait Evaluation loop against astrological baseline
  for (var i = 4; i <= 39; i++) {
    var answer = responses[i];
    if (answer && answer !== "Not Sure / Neutral") {
      evaluated++;
      var expectedAnswer = getExpectedOption(sign, i - 4);
      if (answer.indexOf(expectedAnswer) !== -1 || checkMatch(sign, i - 4, answer)) {
        matches++;
      }
    }
  }
  
  var observedPct = evaluated > 0 ? (matches / evaluated) * 100 : 0;
  var netSignal = (observedPct - 50) / 50 * 100;
  
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var lastRow = sheet.getLastRow();
  
  // Write calculated metrics in subsequent columns
  sheet.getRange(lastRow, 41).setValue(sign);
  sheet.getRange(lastRow, 42).setValue(observedPct.toFixed(1) + "%");
  sheet.getRange(lastRow, 43).setValue((netSignal >= 0 ? "+" : "") + netSignal.toFixed(1) + "%");
}

function calculateZodiacSign(month, day) {
  if ((month == 3 && day >= 21) || (month == 4 && day <= 19)) return "Aries";
  if ((month == 4 && day >= 20) || (month == 5 && day <= 20)) return "Taurus";
  if ((month == 5 && day >= 21) || (month == 6 && day <= 20)) return "Gemini";
  if ((month == 6 && day >= 21) || (month == 7 && day <= 22)) return "Cancer";
  if ((month == 7 && day >= 23) || (month == 8 && day <= 22)) return "Leo";
  if ((month == 8 && day >= 23) || (month == 9 && day <= 22)) return "Virgo";
  if ((month == 9 && day >= 23) || (month == 10 && day <= 22)) return "Libra";
  if ((month == 10 && day >= 23) || (month == 11 && day <= 21)) return "Scorpio";
  if ((month == 11 && day >= 22) || (month == 12 && day <= 21)) return "Sagittarius";
  if ((month == 12 && day >= 22) || (month == 1 && day <= 19)) return "Capricorn";
  if ((month == 1 && day >= 20) || (month == 2 && day <= 18)) return "Aquarius";
  if ((month == 2 && day >= 19) || (month == 3 && day <= 20)) return "Pisces";
  return "Unknown";
}
`;
