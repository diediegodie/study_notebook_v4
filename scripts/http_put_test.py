import requests
import json

url = "http://127.0.0.1:5000/api/notes/10"
payload = {
    "title": "Copy of New notes",
    "content": "asdasdsad**asdasd\nsa**asdsadsda\nasdoiajsdoisajoidas\ntestttt",
    "tags": [],
}
print("Sending PUT to", url)
res = requests.put(url, json=payload)
print("Status:", res.status_code)
try:
    print("Response JSON:", res.json())
except Exception:
    print("Response text:", res.text)
    print("Raw response:", res.content)
