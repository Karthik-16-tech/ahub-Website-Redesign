import logging
import os

logger = logging.getLogger(__name__)


def get_sheets_service():
    try:
        from google.auth import default
        from googleapiclient.discovery import build
        credentials, _ = default()
        return build("sheets", "v4", credentials=credentials)
    except Exception as e:
        logger.warning(f"Google Sheets default credentials failed: {e}")

    # Fallback: try service account JSON from env
    creds_json = os.getenv("GOOGLE_SHEETS_CREDENTIALS_JSON")
    if creds_json:
        try:
            import json
            from google.oauth2 import service_account
            creds_info = json.loads(creds_json)
            credentials = service_account.Credentials.from_service_account_info(
                creds_info,
                scopes=["https://www.googleapis.com/auth/spreadsheets"],
            )
            from googleapiclient.discovery import build
            return build("sheets", "v4", credentials=credentials)
        except Exception as e:
            logger.warning(f"Google Sheets service account failed: {e}")

    return None


SHEET_IDS = {
    "join_us": os.getenv("JOIN_US_SHEET_ID", ""),
    "incubation": os.getenv("INCUBATION_SHEET_ID", ""),
}


def append_to_google_sheets(form_type: str, field_data: dict) -> bool:
    sheet_id = SHEET_IDS.get(form_type)
    if not sheet_id:
        logger.info(f"No Google Sheet configured for {form_type}, skipping")
        return False

    service = get_sheets_service()
    if not service:
        logger.warning("Google Sheets service unavailable, skipping")
        return False

    sheet_name = "Join Us Responses" if form_type == "join_us" else "Incubation Responses"

    header = ["Timestamp", "Form Type"] + list(field_data.keys())
    row = [field_data.get("_submitted_at", ""), form_type] + [
        str(field_data.get(k, "")) for k in field_data.keys()
    ]

    try:
        service.spreadsheets().values().append(
            spreadsheetId=sheet_id,
            range=f"{sheet_name}!A:Z",
            valueInputOption="USER_ENTERED",
            insertDataOption="INSERT_ROWS",
            body={"values": [row]},
        ).execute()
        logger.info(f"Row appended to Google Sheet '{sheet_name}'")
        return True
    except Exception as e:
        logger.error(f"Google Sheets append failed: {e}")
        return False
