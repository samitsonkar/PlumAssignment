🗓️ Appointment Parsing Backend Service

A backend service that converts natural language or image-based appointment requests into structured JSON. All OCR and appointment entity extraction is handled by AI (GPT-4o-mini), so no separate NLP libraries are required.

🔹 Table of Contents

    Features
    Technology Stack
    Project Structure
    API Documentation
    Installation & Setup
    Usage Examples
    Error Handling & Guardrails
    Future Improvements
    References

✨ Features

    Process text or image-based appointment requests using GPT-4o-mini.
    Extract key entities: department, date, time, timezone.
    Normalize dates and times to standard formats.
    Handles ambiguous or incomplete input gracefully with AI-powered clarification.
    Returns structured JSON suitable for scheduling systems.
    Provides error handling and guardrails for missing or unclear information.

🛠️ Technology Stack

    | Layer                     | Technology / Library                           |
    | ------------------------- | ---------------------------------------------- |
    | Backend Framework         | Node.js, Express.js                            |
    | OCR & Entity Extraction   | OpenAI GPT-4o-mini                             |
    | Image Upload              | multer                                         |
    | Date Handling             | date-fns                                       |
    | Environment Configuration | dotenv                                         |
    | Logging (Optional)        | console / Winston (recommended for production) |

📁 Project Structure

    project-root/
    ├─ server.js              # Entry point
    ├─ routes/
    │  └─ schedule.js         # API routes for scheduling
    ├─ services/
    │  └─ ocrService.js       # AI OCR & appointment extraction logic
    ├─ .env                   # Environment variables (API keys, PORT)
    ├─ package.json

📡 API Documentation

    Endpoint: /api/schedule

    Method: POST
    Content-Type: application/json or multipart/form-data

    Request Options

    Text Input
    {
        "text": "Book a dentist appointment next Friday at 3 PM"
    }

    Image Input
    Multipart form: appointmentImage field with image file.

    Response Schema
    {
        "status": "ok" | "needs_clarification" | "error",
        "appointment": {
            "department": "Dentistry",
            "date": "YYYY-MM-DD",
            "time": "HH:mm",
            "tz": "Asia/Kolkata"
        },
        "raw_output": "<raw AI output, optional>"
    }

    Response Examples
    Success
    {
        "status": "ok",
        "appointment": {
            "department": "Dentistry",
            "date": "2025-10-10",
            "time": "15:00",
            "tz": "Asia/Kolkata"
        }
    }

    Needs Clarification
    {
        "status": "needs_clarification",
        "message": "AI could not parse the appointment properly.",
        "raw_output": "{ 'department': 'dentist', 'date': 'next Friday', 'time': null }"
    }

    Error
    {
        "status": "error",
        "message": "No input provided. Please upload an image or text."
    }

⚡ Installation & Setup

    Clone the repository
        git clone <repo_url>
        cd appointment-parser


    Install dependencies
        npm install


    Create .env file
        OPENAI_API_KEY=<your_openai_api_key>
        PORT=5000


    Run the server
        npm start

📝 Usage Examples

    Text input
    curl -X POST http://localhost:5000/api/schedule
    -H "Content-Type: application/json"
    -d '{"text": "Book a dentist appointment next Friday at 3 PM"}'


    Image input
    curl -X POST http://localhost:5000/api/schedule 
    -F "appointmentImage=@/path/to/image.png"

⚠️ Error Handling & Guardrails

    Missing Input: Returns HTTP 400 with message.
    Invalid AI Output: Returns needs_clarification with raw AI output.
    Missing Date or Time: Fallback to current date/time or flag as needs_clarification.
    Internal Errors: Returns HTTP 500 with error message.

🚀 Future Improvements

    Add unit and integration tests.
    Integrate calendar APIs (Google Calendar, Outlook).
    Support multiple languages.
    Add voice-to-text input.

📚 References

OpenAI API Documentation