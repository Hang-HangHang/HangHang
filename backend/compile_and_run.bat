@echo off
cd /d "C:\Users\22836\Desktop\HangHang\backend"
echo Deleting target directory...
rmdir /s /q target 2>nul

echo Compiling project...
"C:\Program Files\JetBrains\IntelliJ IDEA 2023.2\plugins\maven\lib\maven3\bin\mvn" clean compile

echo Compilation completed. Starting application...
"C:\Program Files\JetBrains\IntelliJ IDEA 2023.2\plugins\maven\lib\maven3\bin\mvn" spring-boot:run