$body = '{"question":"Hello"}'
Write-Host "Request body: $body"
$response = Invoke-RestMethod -Uri "http://localhost:8080/api/ai/chat" -Method Post -ContentType "application/json" -Body $body
Write-Host "Response: $response"