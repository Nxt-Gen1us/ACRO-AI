import urllib.request, json

boundary = "testboundary123"
with open("test_resume.txt", "rb") as f:
    file_data = f.read()

body = (
    b"--" + boundary.encode() + b"\r\n"
    b"Content-Disposition: form-data; name=\"file\"; filename=\"test_resume.txt\"\r\n"
    b"Content-Type: text/plain\r\n\r\n"
    + file_data
    + b"\r\n--" + boundary.encode() + b"--\r\n"
)

req = urllib.request.Request(
    "http://localhost:8000/api/v1/parse",
    data=body,
    headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
)

try:
    with urllib.request.urlopen(req) as resp:
        result = json.loads(resp.read())
        print(json.dumps(result, indent=2))
except urllib.error.HTTPError as e:
    print("ERROR:", e.code)
    print(e.read().decode())
