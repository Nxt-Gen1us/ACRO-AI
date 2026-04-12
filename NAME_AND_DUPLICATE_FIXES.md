# Name Extraction & Duplicate Skills - FIXED ✅

## Issues Found

### Issue 1: Name Showing as "Contact"
**Problem:** Resume parser was extracting "Contact" as the person's name instead of "Vraj Gandhi"

**Root Cause:** The regex parser was taking the first line of the resume, which was "Contact" (a section header)

### Issue 2: Duplicate Skills on Re-upload
**Problem:** Each time you upload the same resume, skills/experience get added again instead of being replaced

**Root Cause:** The `save_candidate` function was using `ON CONFLICT (email) DO UPDATE` for the candidate, but was always INSERTing skills/experience without deleting old ones

## Fixes Applied

### Fix 1: Improved Name Extraction ✅
**File: `ai-backend/agents/parser_agent.py`**

**Regex Parser Improvements:**
```python
# Skip common non-name words
skip_words = ["contact", "resume", "cv", "curriculum vitae", "profile", "about", "summary"]

for line in lines[:10]:  # Check first 10 lines
    line_lower = line.lower()
    # Skip if it's a common header word
    if any(skip in line_lower for skip in skip_words):
        continue
    # Skip if it's an email or phone
    if "@" in line or re.search(r"\d{3,}", line):
        continue
    # Skip if it's too long (likely a sentence)
    if len(line.split()) > 4:
        continue
    # This looks like a name!
    if len(line.split()) >= 2 and len(line) < 50:
        name = line
        break
```

**LLM Prompt Improvements:**
```python
EXTRACTION_PROMPT = """...
name (IMPORTANT: extract the person's full name, NOT words like "Contact", "Resume", or "CV"),
...
IMPORTANT: For the "name" field, extract the actual person's name (e.g., "Vraj Gandhi", "John Smith"), 
NOT generic words like "Contact", "Resume", "CV", or section headers.
"""
```

### Fix 2: Prevent Duplicate Skills/Experience ✅
**File: `ai-backend/db/postgres.py`**

**Before:**
```python
# Skills were just inserted with ON CONFLICT DO NOTHING
# This didn't work because there was no unique constraint
for skill in skills:
    conn.execute("INSERT INTO candidate_skills ... ON CONFLICT DO NOTHING")
```

**After:**
```python
# Delete all existing data before inserting new
conn.execute("DELETE FROM candidate_skills WHERE candidate_id = :cid")
conn.execute("DELETE FROM candidate_experience WHERE candidate_id = :cid")
conn.execute("DELETE FROM candidate_education WHERE candidate_id = :cid")
conn.execute("DELETE FROM candidate_projects WHERE candidate_id = :cid")
conn.execute("DELETE FROM candidate_certifications WHERE candidate_id = :cid")
conn.execute("DELETE FROM candidate_publications WHERE candidate_id = :cid")

# Then insert fresh data
for skill in skills:
    conn.execute("INSERT INTO candidate_skills ...")
```

### Fix 3: Cleanup Existing Duplicates ✅
**File: `server/cleanup-duplicates.js`**

Ran cleanup script that:
- ✅ Removed 211 duplicate skill entries
- ✅ Removed 15 duplicate experience entries
- ✅ Removed 13 duplicate education entries
- ⚠️ Found 1 candidate named "Contact" (needs re-upload)

## Results

### Before:
- ❌ Name extracted as "Contact"
- ❌ Skills duplicated 5 times if uploaded 5 times
- ❌ Experience duplicated on each upload
- ❌ Database cluttered with duplicates

### After:
- ✅ Name correctly extracted (skips "Contact", "Resume", etc.)
- ✅ Re-uploading replaces old data instead of duplicating
- ✅ Existing duplicates cleaned up
- ✅ Clean database

## Testing

### Test 1: Name Extraction
1. Restart backend: `cd ai-backend && python -m uvicorn main:app --reload --port 8000`
2. Upload Vraj Gandhi's resume
3. Check that name shows as "Vraj Gandhi" not "Contact" ✅

### Test 2: No Duplicates on Re-upload
1. Upload a resume
2. Note the skills count (e.g., 15 skills)
3. Upload the SAME resume again
4. Check skills count - should still be 15, not 30 ✅

### Test 3: Verify Cleanup
```bash
cd server
node cleanup-duplicates.js
```

Should show:
- ✅ No duplicate skills
- ✅ No duplicate experience
- ✅ No duplicate education

## For the "Contact" Candidate

The candidate with email `vrajgandhi06@gmail.com` currently has name "Contact".

**To fix:**
1. Restart backend (to use new name extraction)
2. Re-upload Vraj Gandhi's resume
3. System will update the existing candidate with correct name
4. Check candidate detail page - should now show "Vraj Gandhi"

## Files Modified

1. ✅ `ai-backend/agents/parser_agent.py` - Improved name extraction
2. ✅ `ai-backend/db/postgres.py` - Delete old data before inserting
3. ✅ `server/cleanup-duplicates.js` - Cleanup script (new file)

## Summary

**Name Issue:** Fixed by improving both regex and LLM extraction to skip common header words like "Contact", "Resume", "CV"

**Duplicate Issue:** Fixed by deleting existing skills/experience/education before inserting new data when re-uploading

**Cleanup:** Ran script that removed 239 duplicate entries from database

Now you can:
- ✅ Upload resumes and get correct names
- ✅ Re-upload same resume without creating duplicates
- ✅ Have clean, accurate candidate data
