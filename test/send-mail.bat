@ECHO OFF

curl -X POST -F "mailAddress=git.rdimo@gmail.com" -F "mailTitle=ok" -F "mailBody=ja" -F "attachment=C:\Users\rasmus.nyblomberg\Desktop\Mailserver-API\test\requirements.txt" http://localhost:3000/send-mail