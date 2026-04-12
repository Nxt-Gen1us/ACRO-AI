from agents.parser_agent import _regex_extract

# Test 1: Resume with "Contact" header
test_text_1 = """Contact
Vraj Gandhi
Email: vrajgandhi06@gmail.com
Phone: +91 1234567890

SKILLS
Python, JavaScript, React, Node.js, MongoDB
"""

# Test 2: Resume with address before name (like user's PDF)
test_text_2 = """Anupam Society Part-1A-33
Ahmedabad, Gujarat
Vraj Gandhi
Email: vrajgandhi06@gmail.com
Phone: +91 1234567890

SKILLS
Python, JavaScript, React, Node.js, MongoDB
"""

# Test 3: Resume with multiple address lines
test_text_3 = """123 Main Street
Apartment 4B
City, State 12345
Contact Information
Vraj Gandhi
vrajgandhi06@gmail.com
+91 1234567890
"""

print("Test 1: Resume with 'Contact' header")
result1 = _regex_extract(test_text_1)
print(f"  Extracted: {result1['name']}")
print(f"  Expected: Vraj Gandhi")
print(f"  ✓ PASS" if result1["name"] == "Vraj Gandhi" else f"  ✗ FAIL")
print()

print("Test 2: Resume with address before name")
result2 = _regex_extract(test_text_2)
print(f"  Extracted: {result2['name']}")
print(f"  Expected: Vraj Gandhi")
print(f"  ✓ PASS" if result2["name"] == "Vraj Gandhi" else f"  ✗ FAIL")
print()

print("Test 3: Resume with multiple address lines")
result3 = _regex_extract(test_text_3)
print(f"  Extracted: {result3['name']}")
print(f"  Expected: Vraj Gandhi")
print(f"  ✓ PASS" if result3["name"] == "Vraj Gandhi" else f"  ✗ FAIL")
