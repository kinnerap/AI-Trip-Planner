$ErrorActionPreference = "Stop"

function Test-Endpoint {
    param($Uri, $Method="GET", $Headers=@{}, $Body=$null)
    Write-Host "Testing $Method $Uri"
    try {
        $params = @{
            Uri = $Uri
            Method = $Method
            Headers = $Headers
            ContentType = "application/json"
        }
        if ($Body) { $params.Body = $Body }
        
        $response = Invoke-RestMethod @params
        Write-Host "Success!"
        return $response
    } catch {
        Write-Host "Error: $($_.Exception.Message)"
        if ($_.Exception.Response) {
            $stream = $_.Exception.Response.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($stream)
            $body = $reader.ReadToEnd()
            Write-Host "Response Body: $body"
        }
    }
}

# 1. Test Root
Test-Endpoint "http://localhost:5000/"

# 2. Login
$loginBody = '{ "email": "user1@gmail.com", "password": "password123" }'
$auth = Test-Endpoint "http://localhost:5000/api/user/login" "POST" @{} $loginBody

if ($auth.token) {
    $token = $auth.token
    Write-Host "Got Token: $token"
    
    # 3. Create Trip
    $tripBody = '{
      "destination_place": "Paris",
      "number_of_days": 8,
      "trip_start_date": "2026-02-05",
      "trip_end_date": "2026-02-13",
      "rest_days": ["2026-02-07"],
      "preference": "both"
    }'
    $headers = @{ "Authorization" = "Bearer $token" }
    Test-Endpoint "http://localhost:5000/api/trip/create" "POST" $headers $tripBody
} else {
    Write-Host "Login failed, cannot test create trip"
}
