# GitHub Setup Guide

## Step 1: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `appointment-scheduler-assistant` (or your choice)
3. Description: `AI-Powered Appointment Scheduler with OCR, Entity Extraction, and Normalization`
4. Choose: **Public** (for submission visibility)
5. **DO NOT** initialize with README (we already have one)
6. Click "Create repository"

## Step 2: Initialize Git and Push

After creating the repository, GitHub will show you a URL like:
`https://github.com/YOUR_USERNAME/appointment-scheduler-assistant.git`

Copy that URL and use it in the commands below.

## Commands to Run

```bash
# 1. Initialize git repository
git init

# 2. Add all files
git add .

# 3. Commit with message
git commit -m "Initial commit: AI-Powered Appointment Scheduler - Complete Implementation"

# 4. Rename branch to main (if needed)
git branch -M main

# 5. Add remote (replace with YOUR repository URL)
git remote add origin https://github.com/YOUR_USERNAME/appointment-scheduler-assistant.git

# 6. Push to GitHub
git push -u origin main
```

## Verification

After pushing, visit your GitHub repository URL to verify:
- All files are uploaded
- README.md displays correctly
- Code is visible

## Repository URL for Submission

Your repository URL will be:
`https://github.com/YOUR_USERNAME/appointment-scheduler-assistant`

Use this URL in your assignment submission.
