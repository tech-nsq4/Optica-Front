# API Testing Script
# This script tests all public endpoints without authentication

$baseUrl = "http://localhost:5174/proxy-api/api/v1"
$results = @()

function Test-Endpoint {
    param(
        [string]$Method,
        [string]$Endpoint,
        [hashtable]$Body = $null,
        [string]$Description
    )
    
    $headers = @{
        'Content-Type' = 'application/json'
        'Accept' = 'application/json'
    }
    
    $result = [PSCustomObject]@{
        Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
        Method = $Method
        Endpoint = $Endpoint
        Description = $Description
        StatusCode = $null
        Success = $false
        Response = $null
        Error = $null
    }
    
    try {
        $params = @{
            Uri = "$baseUrl$Endpoint"
            Method = $Method
            Headers = $headers
            UseBasicParsing = $true
        }
        
        if ($Body) {
            $params.Body = ($Body | ConvertTo-Json -Depth 10)
        }
        
        $response = Invoke-WebRequest @params
        $result.StatusCode = $response.StatusCode
        $result.Success = $response.StatusCode -ge 200 -and $response.StatusCode -lt 300
        $result.Response = $response.Content
        
    } catch {
        $result.Error = $_.Exception.Message
        if ($_.Exception.Response) {
            $result.StatusCode = $_.Exception.Response.StatusCode.Value__
            $reader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
            $result.Response = $reader.ReadToEnd()
            $reader.Close()
        }
    }
    
    return $result
}

Write-Host "Starting API Tests..." -ForegroundColor Cyan
Write-Host "Base URL: $baseUrl" -ForegroundColor Yellow
Write-Host ""

# Test 1: Health Check
Write-Host "[1/8] Testing Health Check..." -ForegroundColor Green
$results += Test-Endpoint -Method "GET" -Endpoint "/admin/health" -Description "System health check"

# Test 2: Super Admin Login - Invalid Credentials
Write-Host "[2/8] Testing Super Admin Login (Invalid)..." -ForegroundColor Green
$results += Test-Endpoint -Method "POST" -Endpoint "/admin/auth/login" -Body @{
    email = "test@example.com"
    password = "wrong"
} -Description "Super admin login with invalid credentials"

# Test 3: Admin Login - Invalid Credentials
Write-Host "[3/8] Testing Admin Login (Invalid)..." -ForegroundColor Green
$results += Test-Endpoint -Method "POST" -Endpoint "/subscriber/auth/login" -Body @{
    phone = "0500000000"
    password = "wrong"
    slug = "test"
} -Description "Admin login with invalid credentials"

# Test 4: Check Slug Availability - Valid Slug
Write-Host "[4/8] Testing Slug Availability..." -ForegroundColor Green
$results += Test-Endpoint -Method "GET" -Endpoint "/subscriber/auth/signup/slug-available?slug=test-store-12345" -Description "Check if slug is available"

# Test 5: Signup Step 1 - Request OTP (Invalid Phone)
Write-Host "[5/8] Testing Signup OTP Request..." -ForegroundColor Green
$results += Test-Endpoint -Method "POST" -Endpoint "/subscriber/auth/signup/account" -Body @{
    phone = "0500000000"
    name = "Test User"
    password = "Test123456"
    password_confirmation = "Test123456"
} -Description "Request signup OTP"

# Test 6: Password Reset - Request OTP (Invalid Phone)
Write-Host "[6/8] Testing Password Reset OTP..." -ForegroundColor Green
$results += Test-Endpoint -Method "POST" -Endpoint "/subscriber/auth/password/otp" -Body @{
    phone = "0500000000"
} -Description "Request password reset OTP"

# Test 7: Check Cities (may require auth)
Write-Host "[7/8] Testing Cities Endpoint..." -ForegroundColor Green
$results += Test-Endpoint -Method "GET" -Endpoint "/admin/cities?active_only=true" -Description "Get list of cities"

# Test 8: Get Labs (may require auth)
Write-Host "[8/8] Testing Labs Endpoint..." -ForegroundColor Green
$results += Test-Endpoint -Method "GET" -Endpoint "/subscriber/labs" -Description "Get list of labs"

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "API Test Results Summary" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

foreach ($result in $results) {
    Write-Host ""
    Write-Host "[$($result.Method)] $($result.Endpoint)" -ForegroundColor Yellow
    Write-Host "  Description: $($result.Description)"
    Write-Host "  Status Code: $($result.StatusCode)"
    
    if ($result.Success) {
        Write-Host "  Result: PASS" -ForegroundColor Green
    } else {
        Write-Host "  Result: FAIL" -ForegroundColor Red
    }
    
    if ($result.Error) {
        Write-Host "  Error: $($result.Error)" -ForegroundColor Red
    }
    
    if ($result.Response -and $result.Response.Length -lt 500) {
        Write-Host "  Response: $($result.Response)"
    } elseif ($result.Response) {
        Write-Host "  Response: (truncated - $($result.Response.Length) chars)"
    }
}

# Save results to file
$results | ConvertTo-Json -Depth 10 | Out-File "api-test-results.json" -Encoding UTF8
Write-Host ""
Write-Host "Results saved to: api-test-results.json" -ForegroundColor Green
