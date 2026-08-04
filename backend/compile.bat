@echo off
cd /d "%~dp0"
echo Compiling SmartLearningApplication...
"C:\Program Files\JetBrains\IntelliJ IDEA 2023.2\plugins\maven\lib\maven3\bin\mvn" clean compile -q
echo Compilation completed.