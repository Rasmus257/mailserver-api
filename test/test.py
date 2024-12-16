# >>> För test

import requests
from pyotp import TOTP

# ändra port numret om du har ändrat det i ../config.json
api_uri = "http://localhost:3000/send-mail"

# behöver vara samma som i din config
pass32 = 'K4ZVUQTSIRMDOWKRGU2WQQTZJM======'
key = TOTP(pass32, digest="SHA512").now()
print(f"key is: {key}")
msg = {
    "mail": "git.rdimo@gmail.com",
    "subject": "test",
    "text": "test",
}
r = requests.post(api_uri,
                  # headers={"Authorization": key},
                  data=msg,
                  files={"attachment": open('requirements.txt', 'rb')}
                  )
# r2 = requests.post(api_uri,
#     headers={"Authorization": key},
#     files={'upload_file': f}
# )

print(r.text, r.status_code)
# print(r2.text, r2.status_code)
