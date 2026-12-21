# Etapa 1: Build com Maven e Java 21
FROM maven:3.9.9-eclipse-temurin-21-alpine AS build
WORKDIR /app

COPY pom.xml .
RUN mvn dependency:go-offline -B

COPY src ./src
RUN mvn clean package -DskipTests -B

# Etapa 2: Runtime leve com JRE 21
FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app

RUN addgroup -S vpv && adduser -S vpv -G vpv \
    && apk add --no-cache wget

COPY --from=build /app/target/*.jar app.jar
RUN chown vpv:vpv app.jar

USER vpv

EXPOSE 8443

HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=5 \
  CMD wget --no-check-certificate -qO- https://localhost:8443/api/crypto/public-key >/dev/null 2>&1 || exit 1

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
