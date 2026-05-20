# Setup Node.js Portable Environment
# This script downloads, extracts, and configures a local, portable Node.js LTS package.

$ErrorActionPreference = "Stop"

$workspaceRoot = "c:\Users\rodrigo.hernandes\source\repos\HotelSystem.Api\PortariadeHotel.api"
$binDir = Join-Path $workspaceRoot ".bin"
$nodeTargetDir = Join-Path $binDir "node-portable"

# Clean up any failed previous runs
if (Test-Path $nodeTargetDir) {
    Write-Host "Cleaning up existing node-portable directory..." -ForegroundColor Yellow
    Remove-Item -Path $nodeTargetDir -Recurse -Force | Out-Null
}

$tempDir = Join-Path $binDir "temp"
if (Test-Path $tempDir) {
    Write-Host "Cleaning up temp directory..." -ForegroundColor Yellow
    Remove-Item -Path $tempDir -Recurse -Force | Out-Null
}

# Create bin directory
if (!(Test-Path $binDir)) {
    New-Item -ItemType Directory -Path $binDir | Out-Null
}
New-Item -ItemType Directory -Path $tempDir | Out-Null

# Download URL for Node.js 22.12.0 LTS (Windows x64 Zip)
$nodeUrl = "https://nodejs.org/dist/v22.12.0/node-v22.12.0-win-x64.zip"
$zipPath = Join-Path $tempDir "node.zip"

Write-Host "Downloading Node.js LTS portable (v22.12.0)..." -ForegroundColor Cyan
Write-Host "URL: $nodeUrl" -ForegroundColor Gray

# Download file using native Windows curl.exe (more robust and faster)
curl.exe -L -o $zipPath $nodeUrl

Write-Host "Extracting Node.js package..." -ForegroundColor Cyan
Expand-Archive -Path $zipPath -DestinationPath $tempDir -Force

Write-Host "Configuring directories..." -ForegroundColor Cyan
# The zip contains a folder like "node-v20.12.2-win-x64". Move the entire folder cleanly.
$extractedDir = Get-ChildItem -Path $tempDir -Directory | Select-Object -First 1

if ($extractedDir) {
    Move-Item -Path $extractedDir.FullName -Destination $nodeTargetDir
} else {
    throw "Failed to locate extracted Node.js folder"
}

Write-Host "Cleaning up temp files..." -ForegroundColor Cyan
Remove-Item -Path $tempDir -Recurse -Force

Write-Host "Node.js portable setup completed successfully!" -ForegroundColor Green
Write-Host "Location: $nodeTargetDir" -ForegroundColor Green

# Test node version
$nodeExe = Join-Path $nodeTargetDir "node.exe"
$nodeVersion = & $nodeExe -v
Write-Host "Test: Node.js version is $nodeVersion" -ForegroundColor Green
