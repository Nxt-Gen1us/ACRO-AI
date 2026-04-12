# ZIP Upload Feature ✅

## Overview
Recruiters can now upload a ZIP file containing multiple resumes instead of selecting files one by one. The system automatically extracts all supported resume files from the ZIP and processes them through the full 3-agent pipeline.

## Features

### Supported Formats
- **ZIP files** containing:
  - PDF resumes
  - DOCX resumes
  - DOC resumes
  - TXT resumes

### Limits
- Max ZIP file size: 100MB
- Max individual resume size: 10MB
- Max resumes per ZIP: 50 files
- Unsupported files in ZIP are automatically skipped

### Smart Extraction
- Automatically skips system files (__MACOSX, .DS_Store)
- Skips directories
- Only extracts supported resume formats
- Handles nested folders (extracts files from any depth)
- Preserves original filenames

## How It Works

### Backend (Python/FastAPI)

**New Endpoint:** `POST /api/v1/orchestrate/zip`

**Process:**
1. Receives ZIP file upload
2. Validates ZIP file (size, format)
3. Extracts all files using Python's `zipfile` module
4. Filters for supported formats (PDF, DOCX, DOC, TXT)
5. Processes each resume through:
   - Agent 1: Parse (Groq AI)
   - Agent 2: Normalize skills
   - Agent 3: Match against selected job
6. Returns results sorted by match score

**Code Location:** `ai-backend/api/orchestrator_routes.py`

### Frontend (React/TypeScript)

**Updated Page:** `src/pages/OrchestratedUpload.tsx`

**Changes:**
- Added ZIP file support to file input
- New ZIP file display with FileArchive icon
- Automatic detection: if ZIP is uploaded, individual files are cleared
- Updated "Run Pipeline" button to work with ZIP files
- Shows "ZIP: X FILES EXTRACTED" in pipeline summary

## Usage

### For Recruiters

1. **Go to Orchestrated Upload page**
2. **Select a job** to match against
3. **Upload ZIP file** in one of two ways:
   - Click the drop zone and select a ZIP file
   - Drag and drop a ZIP file
4. **See ZIP file preview** with filename and size
5. **Click "RUN ALL 3 AGENTS"**
6. **Wait for extraction and processing**
7. **View results** for all extracted resumes

### Example Workflow

```
1. Recruiter has 20 resumes in a folder
2. Compress them into "frontend-candidates.zip"
3. Upload the ZIP file
4. System extracts all 20 resumes
5. Processes each through the pipeline
6. Shows ranked results by match score
7. Top candidates appear first
```

## Technical Details

### ZIP Extraction (Python)
```python
import zipfile
import io

with zipfile.ZipFile(io.BytesIO(zip_bytes), 'r') as zip_ref:
    for filename in zip_ref.namelist():
        # Skip directories and system files
        if filename.endswith('/') or '__MACOSX' in filename:
            continue
        
        # Extract only supported formats
        ext = filename.rsplit(".", 1)[-1].lower()
        if ext in ['pdf', 'docx', 'doc', 'txt']:
            file_data = zip_ref.read(filename)
            # Process file...
```

### Frontend State Management
```typescript
const [zipFile, setZipFile] = useState<File | null>(null);
const [files, setFiles] = useState<FileItem[]>([]);

// When ZIP is uploaded, clear individual files
if (zipFiles.length > 0) {
  setZipFile(zipFiles[0]);
  setFiles([]);
}
```

### API Request
```typescript
const form = new FormData();
form.append("file", zipFile);
form.append("job_id", selectedJobId);
form.append("threshold", threshold.toString());

const res = await fetch(`${API}/orchestrate/zip`, { 
  method: "POST", 
  body: form 
});
```

## Response Format

```json
{
  "pipeline_id": "a1b2c3d4",
  "source": "zip_upload",
  "zip_filename": "frontend-candidates.zip",
  "files_extracted": 20,
  "total": 20,
  "succeeded": 18,
  "failed": 2,
  "total_latency_ms": 45000,
  "job_matched_against": "Senior Frontend Engineer",
  "threshold": 0.65,
  "results": [
    {
      "filename": "john-doe.pdf",
      "status": "complete",
      "agent1": { "name": "John Doe", "skills_raw": [...] },
      "agent2": { "normalized": [...], "inferred": [...] },
      "agent3": { "match_score": 92, "tier": "S", ... }
    },
    // ... more results
  ]
}
```

## Error Handling

### Invalid ZIP File
```json
{
  "detail": "Invalid ZIP file"
}
```

### ZIP Too Large
```json
{
  "detail": "ZIP file too large. Max size: 100MB"
}
```

### No Valid Resumes
```json
{
  "detail": "No valid resume files found in ZIP (supported: PDF, DOCX, DOC, TXT)"
}
```

### Too Many Files
```json
{
  "detail": "Too many files in ZIP. Found 75, max is 50"
}
```

## Benefits

### For Recruiters
- ✅ Upload 50 resumes in one click
- ✅ No need to select files individually
- ✅ Faster bulk processing
- ✅ Organized file management
- ✅ Same powerful AI analysis for all resumes

### For System
- ✅ Efficient batch processing
- ✅ Automatic file filtering
- ✅ Handles nested folders
- ✅ Skips invalid files gracefully
- ✅ Same pipeline as individual uploads

## Testing

### Test 1: Upload ZIP with 5 Resumes
1. Create a ZIP with 5 PDF resumes
2. Upload to Orchestrated Upload page
3. Select a job
4. Run pipeline
5. **Expected:** All 5 resumes processed and ranked

### Test 2: ZIP with Mixed Files
1. Create ZIP with:
   - 3 PDF resumes
   - 2 DOCX resumes
   - 1 image file (should be skipped)
   - 1 text file
2. Upload and run
3. **Expected:** 6 resumes processed (image skipped)

### Test 3: ZIP with Nested Folders
1. Create ZIP with folder structure:
   ```
   resumes.zip
   ├── frontend/
   │   ├── john.pdf
   │   └── jane.pdf
   └── backend/
       └── bob.pdf
   ```
2. Upload and run
3. **Expected:** All 3 resumes extracted and processed

## Files Modified

1. ✅ `ai-backend/api/orchestrator_routes.py` - Added ZIP endpoint
2. ✅ `src/pages/OrchestratedUpload.tsx` - Added ZIP UI support

## Dependencies

### Python
- `zipfile` (built-in) - ZIP extraction
- `io` (built-in) - In-memory file handling

### Frontend
- `lucide-react` - FileArchive icon (already installed)

## Summary

The ZIP upload feature makes bulk resume processing effortless for recruiters. Instead of selecting 50 files individually, they can now:

1. Compress resumes into a ZIP file
2. Upload the ZIP
3. Let the system extract and process everything automatically

The feature integrates seamlessly with the existing 3-agent pipeline and provides the same high-quality AI-powered analysis for every resume.

**Status: READY TO USE** 🚀
