@echo off
cd service-registry && call mvn clean && cd ..
cd api-gateway && call mvn clean && cd ..
cd auth-service && call mvn clean && cd ..
cd student-service && call mvn clean && cd ..
cd placement-service && call mvn clean && cd ..
cd analytics-service && call mvn clean && cd ..
cd attendance-service && call mvn clean && cd ..
cd notification-service && call mvn clean && cd ..
echo "All services cleaned successfully!"
