import { google } from "googleapis";
export const prerender = false; // makes this a dynamic server route

const NAME_MAX_LENGTH = 200;
const EMAIL_MAX_LENGTH = 254;
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The trimmed text of a form field, or null when it is missing, a file, empty or too long. */
function readText(value: FormDataEntryValue | null | undefined, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text !== "" && text.length <= maxLength ? text : null;
}

function answer(status: number, body: { success: boolean; message?: string }): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

export async function POST({ request }: { request: Request }) {
  // A body that isn't a form is refused like a form with nothing in it.
  const data = await request.formData().catch(() => null);

  const name = readText(data?.get("name"), NAME_MAX_LENGTH);
  if (name === null) {
    return answer(400, { success: false, message: `Please enter your name, up to ${NAME_MAX_LENGTH} characters.` });
  }

  const email = readText(data?.get("email"), EMAIL_MAX_LENGTH);
  if (email === null || !EMAIL_SHAPE.test(email)) {
    return answer(400, { success: false, message: "Please enter a valid email address, like you@business.ca." });
  }

  try {
    //Authentication
    const auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(import.meta.env.GOOGLE_SERVICE_ACCOUNT_JSON),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const sheets = google.sheets({ version: "v4", auth });
    const spreadsheetId = "1FtZ4s2B4inV5Wl8cbC2Zo9hiuMld_9BlJfTmBdXOtoY";
    const range = "Sheet1!A2:C2";

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range,
      // RAW stores what the visitor sent as text. USER_ENTERED would run a name like "=1+1" as a formula.
      valueInputOption: "RAW",
      requestBody: {
        // The date is stored as text too; an ISO date still sorts in time order.
        values: [[name, email, new Date().toISOString()]],
      },
    });

    return answer(200, { success: true });
  } catch (err) {
    // The message only: the Google client's error object also carries the request, with the visitor's details in it.
    console.error("Email sign-up failed:", err instanceof Error ? err.message : "unknown error");
    return answer(500, { success: false, message: "Something went wrong. Please try again later." });
  }
}
