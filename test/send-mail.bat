@ECHO OFF

REM Run from this test/ folder so the attachment path resolves.
curl -X POST -F "mail=test@example.com" -F "subject=ok" -F "text=This is a test mail." -F "attachment=@requirements.txt" http://localhost:3000/send-mail
