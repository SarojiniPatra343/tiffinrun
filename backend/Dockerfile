FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY settings.xml .
COPY pom.xml .
COPY src ./src
RUN mvn -s settings.xml clean package -DskipTests

FROM eclipse-temurin:17-jre
COPY --from=build /app/target/food-1.0.jar app.jar
ENTRYPOINT ["java","-XX:MaxRAMPercentage=70","-jar","/app.jar"]